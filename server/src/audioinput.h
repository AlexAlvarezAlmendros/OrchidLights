/*
  OrchidLights
  audioinput.h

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

#ifndef AUDIOINPUT_H
#define AUDIOINPUT_H

#include <QSharedPointer>
#include <QObject>
#include <QVector>
#include <QHash>

class AudioCapture;
class Doc;

/**
 * The one microphone, and who is listening to it.
 *
 * The engine keeps a single audio capture in Doc and hands it to whoever
 * asks. That was fine while the audio triggers were the only listener; with
 * the music clock and the engine's own beat generator on the same device,
 * three things stop being true at once:
 *
 *  - Whoever closes last may not be whoever opened first. The triggers used
 *    to destroy the capture when their last widget went off, which now frees
 *    it under the other two -- and the engine's beat generator keeps a raw
 *    pointer to it.
 *  - A frame is not addressed to anybody. The capture emits one per registered
 *    band count, to every listener, so a listener that asked for sixteen bands
 *    also receives the four the beat generator asked for.
 *  - The frame's buffer belongs to the capture thread. A listener on the main
 *    thread that reads the pointer later reads whatever the next frame wrote.
 *
 * So the capture is opened and closed here and nowhere else, by counting who
 * wants it; frames are copied on the capture thread and delivered as values;
 * and the device is held exactly as long as somebody listens, which is the
 * promise the triggers made and still keep.
 */
class AudioInput : public QObject
{
    Q_OBJECT

public:
    explicit AudioInput(Doc *doc, QObject *parent = nullptr);
    ~AudioInput() override;

    /**
     * Start delivering frames of this many bands to whoever is connected.
     *
     * The key is the listener's identity: asking twice with the same key
     * replaces the earlier request rather than stacking on it. False when the
     * machine has no input at all, with the reason in unavailableReason().
     */
    bool listen(const QObject *key, int bands);

    /** Stop. The device is released when the last listener goes. */
    void unlisten(const QObject *key);

    bool isListening(const QObject *key) const { return m_listeners.contains(key); }

    /** Whether the device is open right now. */
    bool isOpen() const { return m_capture.isNull() == false; }
    QString unavailableReason() const { return m_reason; }

    /**
     * Close and reopen for everybody.
     *
     * The capture reads the chosen device when it opens, so a change of input
     * needs a new one -- including for the engine's beat generator, which is
     * detached first and put back after.
     */
    void restart();

    /**
     * Let go of everything before Doc forgets the capture, and pick it back up
     * after. Doc::clearContents() destroys its capture; anything still holding
     * the old one would keep a second device open beside the next.
     */
    void suspend();
    void resume();

    /**
     * The engine's own beat generator on this input.
     *
     * Kept here because it registers itself on the capture and holds a raw
     * pointer to it: switching it on and off has to be told to the thing that
     * decides when the capture dies.
     */
    bool setEngineBeats(bool on);
    bool engineBeats() const;

signals:
    /** One analysed frame: band magnitudes, the loudest of them, and the
     *  smoothed signal power out of 0x7FFF. Emitted on the capture thread
     *  with its own copy, so a queued receiver reads what was sent. */
    void frame(const QVector<double> &bands, double maxMagnitude, quint32 power);

    /** The device opened, closed or was replaced. */
    void changed();

private:
    void open();
    void close();
    void registerAll();
    void unregisterAll();

    Doc *m_doc = nullptr;
    QSharedPointer<AudioCapture> m_capture;
    QHash<const QObject *, int> m_listeners;
    QString m_reason;
    bool m_suspended = false;
    bool m_beatsWhileSuspended = false;
};

#endif // AUDIOINPUT_H
