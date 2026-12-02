/*
  OrchidLights
  audioinput.cpp

  Copyright (c) 2026 Alex Alvarez

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

      http://www.apache.org/licenses/LICENSE-2.0.txt

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.
*/

#include <QMediaDevices>
#include <QAudioDevice>

#include "audioinput.h"

#include "inputoutputmap.h"
#include "audiocapture.h"
#include "doc.h"

namespace
{
    /**
     * Whether this machine has anything to listen with.
     *
     * And a way to say it has not, for the tests: a smoke test that opens the
     * microphone of whoever runs it measures their room, and passes or fails
     * on whether they were talking.
     */
    bool noInput()
    {
        return qEnvironmentVariableIsSet("ORCHID_NO_AUDIO_INPUT")
               || QMediaDevices::audioInputs().isEmpty();
    }
}

AudioInput::AudioInput(Doc *doc, QObject *parent)
    : QObject(parent)
    , m_doc(doc)
{
    Q_ASSERT(doc != nullptr);
}

AudioInput::~AudioInput()
{
    unregisterAll();
    if (m_capture.isNull() == false)
        disconnect(m_capture.data(), nullptr, this, nullptr);
    m_capture.clear();
}

bool AudioInput::listen(const QObject *key, int bands)
{
    if (bands <= 0 || bands > FREQ_SUBBANDS_MAX_NUMBER)
        bands = FREQ_SUBBANDS_DEFAULT_NUMBER;

    /* Before anything else: a machine with no input at all.
     *
     * Doc hands back a capture object either way -- it is the Qt backend that
     * fails later, quietly -- so without this check the daemon reported that it
     * was listening on a server with no sound card. CI caught it, because a
     * runner is precisely that machine. */
    if (noInput())
    {
        m_reason = QStringLiteral("This machine has no audio input");
        return false;
    }

    const int previous = m_listeners.value(key, 0);
    if (previous == bands)
        return true;

    m_listeners.insert(key, bands);

    if (m_suspended)
        return true;

    if (m_capture.isNull())
    {
        open();
        if (m_capture.isNull())
        {
            m_listeners.remove(key);
            return false;
        }
        /* open() registered everybody, this one included. */
        emit changed();
        return true;
    }

    /* The new count goes on before the old one comes off: the capture stops
       its thread when the last band is unregistered, and a listener changing
       its mind should not make the device blink. */
    m_capture->registerBandsNumber(bands);
    if (previous > 0)
        m_capture->unregisterBandsNumber(previous);

    return true;
}

void AudioInput::unlisten(const QObject *key)
{
    const int bands = m_listeners.take(key);
    if (bands <= 0)
        return;

    if (m_capture.isNull() || m_suspended)
        return;

    m_capture->unregisterBandsNumber(bands);

    if (m_listeners.isEmpty() && engineBeats() == false)
    {
        close();
        emit changed();
    }
}

void AudioInput::open()
{
    m_capture = m_doc->audioInputCapture();
    if (m_capture.isNull())
    {
        m_reason = QStringLiteral("This machine has no audio capture");
        return;
    }

    /* Direct, so the copy is taken on the capture thread while it still holds
       the frame: the buffer is the capture's own and the next frame overwrites
       it. What leaves here is a value, queued to whoever lives elsewhere. */
    connect(m_capture.data(), &AudioCapture::dataProcessed, this,
            [this](double *bands, int size, double maxMagnitude, quint32 power) {
        if (bands == nullptr || size <= 0)
            return;
        emit frame(QVector<double>(bands, bands + size), maxMagnitude, power);
    }, Qt::DirectConnection);

    registerAll();
    m_reason.clear();
}

void AudioInput::close()
{
    if (m_capture.isNull())
        return;

    disconnect(m_capture.data(), nullptr, this, nullptr);
    m_capture.clear();

    /* Never under the engine's beat generator: it holds a raw pointer to the
       capture and reaches through it the next time its type changes. */
    if (engineBeats() == false)
        m_doc->destroyAudioCapture();
}

void AudioInput::registerAll()
{
    if (m_capture.isNull())
        return;

    /* Registering is what opens the microphone: the capture starts its thread
       on the first band registered and stops on the last unregistered. */
    for (auto it = m_listeners.constBegin(); it != m_listeners.constEnd(); ++it)
        m_capture->registerBandsNumber(it.value());
}

void AudioInput::unregisterAll()
{
    if (m_capture.isNull())
        return;

    for (auto it = m_listeners.constBegin(); it != m_listeners.constEnd(); ++it)
        m_capture->unregisterBandsNumber(it.value());
}

void AudioInput::restart()
{
    const bool beats = engineBeats();
    if (m_capture.isNull() && beats == false)
        return;

    if (beats)
        m_doc->inputOutputMap()->setBeatGeneratorType(InputOutputMap::Internal);

    unregisterAll();
    close();

    if (m_listeners.isEmpty() == false || beats)
        open();

    if (beats && m_capture.isNull() == false)
        m_doc->inputOutputMap()->setBeatGeneratorType(InputOutputMap::Audio);

    emit changed();
}

void AudioInput::suspend()
{
    if (m_suspended)
        return;

    /* Detached before Doc drops the capture, so the generator lets go of its
       pointer while the thing it points at is still alive. Whatever is loaded
       next says what the generator should be. */
    if (engineBeats())
        m_doc->inputOutputMap()->setBeatGeneratorType(InputOutputMap::Internal);

    unregisterAll();
    close();
    m_suspended = true;
}

void AudioInput::resume()
{
    if (m_suspended == false)
        return;
    m_suspended = false;

    if (m_listeners.isEmpty() == false || engineBeats())
    {
        if (noInput())
        {
            m_reason = QStringLiteral("This machine has no audio input");
            m_listeners.clear();
        }
        else
        {
            open();
        }
    }

    emit changed();
}

bool AudioInput::engineBeats() const
{
    return m_doc->inputOutputMap()->beatGeneratorType() == InputOutputMap::Audio;
}

bool AudioInput::setEngineBeats(bool on)
{
    InputOutputMap *map = m_doc->inputOutputMap();

    if (on == false)
    {
        if (engineBeats())
            map->setBeatGeneratorType(InputOutputMap::Internal);

        if (m_listeners.isEmpty() && m_capture.isNull() == false)
        {
            close();
            emit changed();
        }
        return true;
    }

    if (engineBeats())
        return true;

    if (noInput())
    {
        m_reason = QStringLiteral("This machine has no audio input");
        return false;
    }

    /* Held from here too, so the capture outlives whoever stops listening
       first. */
    const bool wasOpen = m_capture.isNull() == false;
    if (wasOpen == false && m_suspended == false)
        open();

    map->setBeatGeneratorType(InputOutputMap::Audio);

    if (wasOpen == false)
        emit changed();
    return true;
}
