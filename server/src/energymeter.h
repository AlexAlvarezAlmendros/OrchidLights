/*
  OrchidLights
  energymeter.h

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

#ifndef ENERGYMETER_H
#define ENERGYMETER_H

#include <QVector>

/**
 * How hard the music is going, from the spectrum the capture already makes.
 *
 * Not a loudness meter. The gain between the sound desk and this input is
 * whatever somebody left it at, so an absolute level means nothing: the same
 * song arrives at -20 dB in one room and at 0 in the next. What survives the
 * gain is how a moment compares with the loudest the last minutes have been,
 * so everything here is measured against a ceiling that follows the music up
 * at once and comes down slowly.
 *
 * Two things are followed, because either alone is fooled. Loudness alone
 * calls a breakdown with a wall of pads "high"; the low end alone calls a
 * quiet intro with a kick "high". The energy is the lesser of the two: a
 * section is full when both are near their ceilings, and low when the low end
 * has gone or everything has.
 *
 * No Qt beyond the container and no clock of its own: time is whatever the
 * caller says each frame lasted. That is what lets a recording be measured
 * faster than it plays, and the same numbers come out.
 */
class EnergyMeter final
{
public:
    enum Level { Low = 0, Mid = 1, High = 2 };

    EnergyMeter();

    void reset();

    /** One frame: the band magnitudes, the signal power out of 0x7FFF, and
     *  how long the frame lasted in seconds. */
    void push(const QVector<double> &bands, quint32 power, double seconds);

    /** 0..1, against the recent ceiling. 0.5 while there is too little music
     *  to compare with. */
    double energy() const { return m_energy; }

    /** The low end alone, 0..1 against its own ceiling. */
    double bass() const { return m_bassNorm; }

    /** Loudness alone, the same way. */
    double loudness() const { return m_loudNorm; }

    /** The level, with hysteresis: a section hovering on a threshold stays
     *  where it was instead of flapping. */
    Level level() const { return m_level; }

    /** No signal at all, and for how long, in seconds. */
    bool silent() const { return m_silentFor > 0.0; }
    double silentFor() const { return m_silentFor; }

    /** Whether there has been enough music since the last silence for the
     *  numbers above to mean anything. */
    bool settled() const { return m_heardFor >= warmUpSeconds; }

    /**
     * The low end came back after being away: the moment a room jumps.
     *
     * Read once -- asking clears it. It is an event, and an event read twice
     * is two drops.
     */
    bool takeDrop();

    /** The low end went away after carrying the track for a while. */
    bool takeBreak();

    /* ---- tuning, public so the bench can print what it measured with ---- */

    /** How far below the ceiling counts as nothing, in dB. Measured, not
     *  chosen: across thirty-five tracks a full section sits within 4 dB of
     *  the ceiling, a groove that is not the drop 4 to 10 below, and a
     *  breakdown 12 or more -- in the low end, often 20. */
    double loudSpanDb = 15.0;
    double bassSpanDb = 15.0;

    /** How far above the first seconds of music the ceilings start. */
    double headroomDb = 4.5;

    /** dB per second the ceilings come down while nothing reaches them. */
    double ceilingDecayDb = 0.04;

    /** 0.72 of the span is 4 dB under the ceiling; 0.25 is 11. */
    double highAbove = 0.72;
    double lowBelow = 0.25;
    double hysteresis = 0.05;

    double warmUpSeconds = 6.0;

private:
    double m_loudFast = 0.0;
    double m_loudSlow = 0.0;
    double m_bassFast = 0.0;
    double m_bassSlow = 0.0;
    double m_loudCeiling = 0.0;
    double m_bassCeiling = 0.0;
    bool m_primed = false;

    double m_energy = 0.5;
    double m_bassNorm = 0.5;
    double m_loudNorm = 0.5;
    Level m_level = Mid;

    double m_silentFor = 0.0;
    double m_heardFor = 0.0;

    /** How long the low end has been continuously present or absent. */
    double m_bassUpFor = 0.0;
    double m_bassDownFor = 0.0;
    bool m_bassWasCarrying = false;

    bool m_drop = false;
    bool m_break = false;
};

#endif // ENERGYMETER_H
