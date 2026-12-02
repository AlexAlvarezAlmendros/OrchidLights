/*
  OrchidLights
  musicclock.h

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

#ifndef MUSICCLOCK_H
#define MUSICCLOCK_H

#include <QElapsedTimer>
#include <QJsonObject>
#include <QObject>
#include <QVector>
#include <QTimer>

#include "energymeter.h"

class AudioInput;
class Doc;

/**
 * Where in the music the desk is: the beat, the bar, the phrase, and how hard
 * it is going.
 *
 * The engine already knows what a beat is and can take one from its own
 * metronome or from the audio input. What it has no word for is everything a
 * person counting along would add: that this beat is the first of a bar, that
 * this bar opens a phrase, that the track just dropped. Those are what a light
 * change wants to land on, so they are counted here, on top of the engine's
 * beat and never instead of it.
 *
 * Three things it is honest about not knowing:
 *
 *  - Where "one" is. The beat tracker finds a pulse, not a downbeat. The bar
 *    is a count from an anchor, moved by a drop and by downbeat().
 *  - What a section is. The energy is loudness and low end against their
 *    recent ceilings; a level is adopted only after it has held for a bar,
 *    and on a bar line, so it changes with the music and not during it.
 *  - Whether there is a beat at all. Measured on thirty-five tracks, the
 *    tracker skips beats in thirty-four of them -- a median of nineteen times
 *    a track -- and in one of three it goes quiet for five seconds or more,
 *    thirty-three at worst. A chaser on beats would stand still through
 *    that. So when the audio source owes a beat and has not sent one, the
 *    clock sends it at the last tempo: a flywheel, which a real beat takes
 *    back the moment one arrives.
 */
class MusicClock : public QObject
{
    Q_OBJECT

public:
    enum Source { None, Internal, Audio };

    /** One beat, and everything that is true of it. */
    struct Moment
    {
        int beat = 1;               //!< 1..beatsPerBar
        int bar = 1;                //!< 1..barsPerPhrase
        qint64 bars = 0;            //!< bars since the clock started; never goes back
        bool barStart = false;
        bool phraseStart = false;
        bool section = false;       //!< the energy level changed on this bar line
        bool drop = false;
        bool breakdown = false;
        EnergyMeter::Level level = EnergyMeter::Mid;
        int bpm = 0;
    };

    MusicClock(Doc *doc, AudioInput *input, QObject *parent = nullptr);
    ~MusicClock() override;

    /* ---- the beat ------------------------------------------------------- */

    Source source() const;

    /**
     * Where the beat comes from. Goes through the engine's own generator, so
     * it is what the .qxw says and what QLC+ would read back.
     *
     * False with a reason when the machine has no audio input to take it from.
     */
    bool setSource(Source source, QString &errorMessage);

    static QString sourceName(Source source);
    static bool sourceFromName(const QString &name, Source &source);

    int bpm() const;

    /** The tempo once it has stopped moving, 0 while it has not: the median
     *  of the recent beats, when most of them agree with it. */
    int steadyBpm() const;

    /* ---- the count ------------------------------------------------------ */

    void setMeter(int beatsPerBar, int barsPerPhrase);
    int beatsPerBar() const { return m_beatsPerBar; }
    int barsPerPhrase() const { return m_barsPerPhrase; }

    /** "One is here": the beat nearest to now opens a bar and a phrase. */
    void downbeat();

    int beatInBar() const { return m_beat; }
    int barInPhrase() const { return m_bar; }
    qint64 bars() const { return m_bars; }

    /* ---- the energy ----------------------------------------------------- */

    /**
     * Listen to the room for its energy, whatever the beat comes from.
     *
     * Asked for, not assumed: opening a microphone is not a neutral act, and
     * a clock that only counts a metronome has no use for one.
     */
    void setListening(bool on);
    bool listening() const { return m_listening; }

    /** Whether the input is actually open and frames are arriving. */
    bool hearing() const;
    QString unavailableReason() const;

    /** A level set by hand, which wins over the measured one; -1 gives the
     *  measure back. The fader for a room with no microphone. */
    void setManualLevel(int level);
    int manualLevel() const { return m_manualLevel; }

    EnergyMeter::Level level() const { return m_level; }
    double energy() const;

    /** Seconds of silence after which silenceChanged(true) is sent; 0 never. */
    void setSilenceAfter(int seconds) { m_silenceAfter = seconds; }
    bool silent() const { return m_silent; }

    static QString levelName(EnergyMeter::Level level);
    static bool levelFromName(const QString &name, EnergyMeter::Level &level);

    QJsonObject toJson() const;

signals:
    /** Every beat, whoever generated it. */
    void beat(int bpm);

    /** Every beat again, with the count: what the autopilot decides on. */
    void moment(const MusicClock::Moment &moment);

    void silenceChanged(bool silent);

    /** Source, availability, level or meter changed: state worth resending. */
    void changed();

private slots:
    void onBeat();
    void onFrame(const QVector<double> &bands, double maxMagnitude, quint32 power);
    void onFlywheel();
    void refresh();

private:
    /** Decide the level on a bar line. True when it changed. */
    bool adoptLevel();
    EnergyMeter::Level measuredLevel() const;

    Doc *m_doc = nullptr;
    AudioInput *m_input = nullptr;
    EnergyMeter m_meter;

    int m_beatsPerBar = 4;
    int m_barsPerPhrase = 8;
    int m_beat = 0;
    int m_bar = 1;
    qint64 m_bars = 0;

    bool m_listening = false;
    int m_manualLevel = -1;
    EnergyMeter::Level m_level = EnergyMeter::Mid;
    EnergyMeter::Level m_candidate = EnergyMeter::Mid;
    int m_candidateBars = 0;
    int m_levelBars = 0;        //!< bars the current level has held
    int m_levelLock = 0;        //!< bars left before the level may change again

    bool m_pendingDrop = false;
    bool m_pendingBreak = false;
    bool m_pendingDownbeat = false;

    int m_silenceAfter = 0;
    bool m_silent = false;

    QElapsedTimer m_frameClock;
    QElapsedTimer m_beatClock;
    QTimer m_flywheel;
    bool m_synthetic = false;
    int m_lastBpm = 0;
    QVector<int> m_recentBpm;
};

Q_DECLARE_METATYPE(MusicClock::Moment)

#endif // MUSICCLOCK_H
