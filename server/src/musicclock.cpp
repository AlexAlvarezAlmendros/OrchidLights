/*
  OrchidLights
  musicclock.cpp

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

#include <algorithm>

#include "musicclock.h"
#include "audioinput.h"

#include "inputoutputmap.h"
#include "mastertimer.h"
#include "doc.h"

namespace
{
    /* The capture's default, and what the energy meter was tuned on. */
    constexpr int BANDS = 16;

    /* The tempo the flywheel turns at before anything has been heard. */
    constexpr int DEFAULT_BPM = 120;

    /* Beats kept to judge whether the tempo has settled. Measured: on one
       track in five the tracker spends a fifth of its beats on another
       estimate, usually the double or the half. */
    constexpr int RECENT_BEATS = 16;

    /* A level has to be seen on this many bar lines running before it is
       adopted, and then stays at least this many bars. */
    constexpr int CONFIRM_BARS = 2;
    constexpr int MIN_LEVEL_BARS = 2;

    /* After a drop the slow followers are still on their way up, and for a few
       bars the measure reads lower than the room is. */
    constexpr int DROP_LOCK_BARS = 4;
    constexpr int BREAK_LOCK_BARS = 2;
}

MusicClock::MusicClock(Doc *doc, AudioInput *input, QObject *parent)
    : QObject(parent)
    , m_doc(doc)
    , m_input(input)
{
    Q_ASSERT(doc != nullptr);
    Q_ASSERT(input != nullptr);

    qRegisterMetaType<MusicClock::Moment>();

    /* So the first beat heard opens a bar and a phrase. */
    m_beat = m_beatsPerBar;
    m_bar = m_barsPerPhrase;

    /* The map's beat and not the timer's: the timer only announces the ones it
       generates itself, so with any external source there would be nothing to
       count -- and nothing to blink the metronome with. */
    connect(doc->inputOutputMap(), &InputOutputMap::beat, this, &MusicClock::onBeat);
    connect(doc->inputOutputMap(), &InputOutputMap::beatGeneratorTypeChanged,
            this, &MusicClock::refresh);

    connect(input, &AudioInput::frame, this, &MusicClock::onFrame);
    connect(input, &AudioInput::changed, this, &MusicClock::changed);

    m_flywheel.setSingleShot(true);
    m_flywheel.setTimerType(Qt::PreciseTimer);
    connect(&m_flywheel, &QTimer::timeout, this, &MusicClock::onFlywheel);

    refresh();
}

MusicClock::~MusicClock()
{
    m_input->unlisten(this);
}

/*****************************************************************************
 * The beat
 *****************************************************************************/

MusicClock::Source MusicClock::source() const
{
    switch (m_doc->inputOutputMap()->beatGeneratorType())
    {
    case InputOutputMap::Internal:
        return Internal;
    case InputOutputMap::Audio:
        return Audio;
    default:
        return None;
    }
}

bool MusicClock::setSource(Source source, QString &errorMessage)
{
    InputOutputMap *map = m_doc->inputOutputMap();

    if (source == Audio)
    {
        if (m_input->setEngineBeats(true) == false)
        {
            errorMessage = m_input->unavailableReason();
            return false;
        }
    }
    else
    {
        /* Through the input, which is what knows whether the capture may go
           once the generator lets go of it. */
        m_input->setEngineBeats(false);
        map->setBeatGeneratorType(source == Internal ? InputOutputMap::Internal
                                                     : InputOutputMap::Disabled);
    }

    refresh();
    return true;
}

QString MusicClock::sourceName(Source source)
{
    switch (source)
    {
    case Internal:
        return QStringLiteral("internal");
    case Audio:
        return QStringLiteral("audio");
    default:
        return QStringLiteral("none");
    }
}

bool MusicClock::sourceFromName(const QString &name, Source &source)
{
    if (name == QStringLiteral("internal"))
        source = Internal;
    else if (name == QStringLiteral("audio"))
        source = Audio;
    else if (name == QStringLiteral("none"))
        source = None;
    else
        return false;
    return true;
}

int MusicClock::bpm() const
{
    return m_doc->masterTimer()->bpmNumber();
}

int MusicClock::steadyBpm() const
{
    /* The metronome is as steady as a tempo gets. */
    if (source() == Internal)
        return bpm();

    if (m_recentBpm.size() < RECENT_BEATS / 2)
        return 0;

    QVector<int> sorted = m_recentBpm;
    std::sort(sorted.begin(), sorted.end());
    const int median = sorted.at(sorted.size() / 2);

    int agree = 0;
    for (int one : m_recentBpm)
    {
        if (qAbs(one - median) <= 2)
            agree++;
    }

    return agree * 4 >= m_recentBpm.size() * 3 ? median : 0;
}

void MusicClock::refresh()
{
    const bool wanted = m_listening || source() == Audio;

    if (wanted && m_input->isListening(this) == false)
    {
        if (m_input->listen(this, BANDS))
        {
            m_meter.reset();
            m_frameClock.invalidate();
        }
    }
    else if (wanted == false && m_input->isListening(this))
    {
        m_input->unlisten(this);
        m_meter.reset();
        if (m_silent)
        {
            m_silent = false;
            emit silenceChanged(false);
        }
    }

    if (source() == Audio)
    {
        /* Nothing has been heard yet and the tracker takes four or five
           seconds to find a pulse: turn at the last tempo until it does. */
        if (m_flywheel.isActive() == false)
            m_flywheel.start(60000 / qMax(30, m_lastBpm > 0 ? m_lastBpm : DEFAULT_BPM));
    }
    else
    {
        m_flywheel.stop();
        m_recentBpm.clear();
    }

    emit changed();
}

void MusicClock::onFlywheel()
{
    if (source() != Audio)
        return;

    const int bpm = m_lastBpm > 0 ? m_lastBpm : DEFAULT_BPM;

    /* Silence is not a missed beat. With nothing playing there is nothing to
       keep time with; look again shortly, so the pulse is back as soon as the
       music is and does not wait for the tracker to find it. */
    if (hearing() && m_meter.silent())
    {
        m_flywheel.start(250);
        return;
    }

    /* Through the engine's own entry point for an external beat, so a chaser
       on beats steps on this one exactly as it would on a detected one. The
       slot is protected -- it is what the capture's signal is wired to -- so
       it is invoked the way a signal would, by name. */
    m_synthetic = true;
    QMetaObject::invokeMethod(m_doc->inputOutputMap(), "slotProcessBeat",
                              Qt::DirectConnection, Q_ARG(int, bpm));
    m_synthetic = false;
}

/*****************************************************************************
 * The count
 *****************************************************************************/

void MusicClock::setMeter(int beatsPerBar, int barsPerPhrase)
{
    m_beatsPerBar = qBound(1, beatsPerBar, 16);
    m_barsPerPhrase = qBound(1, barsPerPhrase, 64);
    m_beat = qMin(m_beat, m_beatsPerBar);
    m_bar = qMin(m_bar, m_barsPerPhrase);
}

void MusicClock::downbeat()
{
    const int period = 60000 / qMax(30, bpm());

    /* Nobody taps exactly on the beat. A tap in the first half of a beat
       means the one that just went by; in the second half, the one coming. */
    if (m_beatClock.isValid() && m_beatClock.elapsed() < period / 2)
    {
        Moment late;
        late.barStart = true;
        late.phraseStart = true;
        late.level = m_level;
        late.bpm = bpm();

        if (m_beat != 1)
            m_bars++;
        m_beat = 1;
        m_bar = 1;

        late.beat = m_beat;
        late.bar = m_bar;
        late.bars = m_bars;
        emit moment(late);
        emit changed();
        return;
    }

    m_pendingDownbeat = true;
}

EnergyMeter::Level MusicClock::measuredLevel() const
{
    if (m_manualLevel >= 0)
        return EnergyMeter::Level(m_manualLevel);

    /* Nothing to measure with: the middle, which is the level every rule
       written without a second thought accepts. */
    if (hearing() == false || m_meter.settled() == false)
        return EnergyMeter::Mid;

    return m_meter.level();
}

bool MusicClock::adoptLevel()
{
    const EnergyMeter::Level measured = measuredLevel();
    m_levelBars++;

    if (m_levelLock > 0)
        m_levelLock--;

    if (measured == m_level)
    {
        m_candidate = m_level;
        m_candidateBars = 0;
        return false;
    }

    /* By hand is on purpose: no waiting to see whether it holds. */
    if (m_manualLevel >= 0)
    {
        m_level = measured;
        m_levelBars = 0;
        return true;
    }

    if (measured == m_candidate)
        m_candidateBars++;
    else
    {
        m_candidate = measured;
        m_candidateBars = 1;
    }

    if (m_candidateBars < CONFIRM_BARS || m_levelBars < MIN_LEVEL_BARS || m_levelLock > 0)
        return false;

    m_level = measured;
    m_levelBars = 0;
    m_candidateBars = 0;
    return true;
}

void MusicClock::onBeat()
{
    const int now = bpm();
    if (now > 0)
        m_lastBpm = now;

    if (m_synthetic == false && now > 0)
    {
        m_recentBpm.append(now);
        while (m_recentBpm.size() > RECENT_BEATS)
            m_recentBpm.removeFirst();
    }

    m_beatClock.restart();

    Moment here;

    if (m_pendingDownbeat)
    {
        m_pendingDownbeat = false;
        m_beat = m_beatsPerBar;
        m_bar = m_barsPerPhrase;
    }

    m_beat++;
    if (m_beat > m_beatsPerBar)
    {
        m_beat = 1;
        m_bars++;
        here.barStart = true;

        m_bar++;
        if (m_bar > m_barsPerPhrase)
        {
            m_bar = 1;
            here.phraseStart = true;
        }
    }

    if (m_pendingDrop)
    {
        m_pendingDrop = false;
        m_pendingBreak = false;

        /* The low end is noticed about a beat after it lands, so the beat
           being counted is the second of the bar that just opened. Counting
           it as such is what puts the next bar line back on the music. */
        if (here.barStart == false)
        {
            m_bars++;
            m_beat = qMin(2, m_beatsPerBar);
        }
        m_bar = 1;

        here.drop = true;
        here.barStart = true;
        here.phraseStart = true;

        if (m_manualLevel < 0)
        {
            here.section = m_level != EnergyMeter::High;
            m_level = EnergyMeter::High;
            m_levelBars = 0;
            m_levelLock = DROP_LOCK_BARS;
            m_candidateBars = 0;
        }
    }
    else if (here.barStart)
    {
        if (m_pendingBreak)
        {
            m_pendingBreak = false;
            here.breakdown = true;

            if (m_manualLevel < 0)
            {
                here.section = m_level != EnergyMeter::Low;
                m_level = EnergyMeter::Low;
                m_levelBars = 0;
                m_levelLock = BREAK_LOCK_BARS;
                m_candidateBars = 0;
            }
        }
        else
        {
            here.section = adoptLevel();
        }
    }

    here.beat = m_beat;
    here.bar = m_bar;
    here.bars = m_bars;
    here.level = m_level;
    here.bpm = now;

    /* The flywheel, wound again. A real beat buys a beat and a half before it
       is declared missing; one of the flywheel's own is followed a beat
       later, or it would turn at two thirds of the tempo. */
    if (source() == Audio)
    {
        const int period = 60000 / qMax(30, m_lastBpm > 0 ? m_lastBpm : DEFAULT_BPM);
        m_flywheel.start(m_synthetic ? period : period * 3 / 2);
    }

    emit beat(now);
    emit moment(here);

    if (here.section)
        emit changed();
}

/*****************************************************************************
 * The energy
 *****************************************************************************/

void MusicClock::setListening(bool on)
{
    if (m_listening == on)
        return;

    m_listening = on;
    refresh();
}

bool MusicClock::hearing() const
{
    return m_input->isListening(this) && m_input->isOpen();
}

QString MusicClock::unavailableReason() const
{
    if (hearing())
        return QString();
    return m_input->unavailableReason();
}

void MusicClock::setManualLevel(int level)
{
    const int bounded = level < 0 ? -1 : qMin(level, int(EnergyMeter::High));
    if (bounded == m_manualLevel)
        return;

    m_manualLevel = bounded;
    emit changed();
}

double MusicClock::energy() const
{
    if (m_manualLevel >= 0)
        return m_manualLevel / 2.0;
    if (hearing() == false)
        return 0.5;
    return m_meter.energy();
}

void MusicClock::onFrame(const QVector<double> &bands, double maxMagnitude, quint32 power)
{
    Q_UNUSED(maxMagnitude)

    /* A frame is not addressed to anybody: the capture sends one per band
       count somebody registered, to everyone. */
    if (bands.size() != BANDS || m_input->isListening(this) == false)
        return;

    /* How long this frame lasted is how long it has been since the last one.
       Bounded, because a daemon held up for a second did not hear a second of
       whatever the frame after it contains. */
    double seconds = 2048.0 / 44100.0;
    if (m_frameClock.isValid())
        seconds = qBound(0.01, m_frameClock.nsecsElapsed() / 1e9, 0.25);
    m_frameClock.restart();

    m_meter.push(bands, power, seconds);

    if (m_meter.takeDrop())
        m_pendingDrop = true;
    if (m_meter.takeBreak())
        m_pendingBreak = true;

    const bool silent = m_silenceAfter > 0 && m_meter.silentFor() >= m_silenceAfter;
    if (silent != m_silent)
    {
        m_silent = silent;
        emit silenceChanged(silent);
        emit changed();
    }
}

QString MusicClock::levelName(EnergyMeter::Level level)
{
    switch (level)
    {
    case EnergyMeter::Low:
        return QStringLiteral("low");
    case EnergyMeter::High:
        return QStringLiteral("high");
    default:
        return QStringLiteral("mid");
    }
}

bool MusicClock::levelFromName(const QString &name, EnergyMeter::Level &level)
{
    if (name == QStringLiteral("low"))
        level = EnergyMeter::Low;
    else if (name == QStringLiteral("mid"))
        level = EnergyMeter::Mid;
    else if (name == QStringLiteral("high"))
        level = EnergyMeter::High;
    else
        return false;
    return true;
}

QJsonObject MusicClock::toJson() const
{
    QJsonObject json;
    json["source"] = sourceName(source());
    json["bpm"] = bpm();
    json["steady"] = steadyBpm() > 0;
    json["beat"] = qBound(1, m_beat, m_beatsPerBar);
    json["bar"] = qBound(1, m_bar, m_barsPerPhrase);
    json["beatsPerBar"] = m_beatsPerBar;
    json["barsPerPhrase"] = m_barsPerPhrase;
    json["energy"] = qRound(energy() * 100.0) / 100.0;
    json["level"] = levelName(m_level);
    if (m_manualLevel >= 0)
        json["manualLevel"] = levelName(EnergyMeter::Level(m_manualLevel));
    json["hearing"] = hearing();
    json["silent"] = m_silent;
    if ((m_listening || source() == Audio) && hearing() == false
        && m_input->unavailableReason().isEmpty() == false)
    {
        json["unavailable"] = m_input->unavailableReason();
    }
    return json;
}
