/*
  OrchidLights
  energymeter.cpp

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

#include <cmath>

#include <QtGlobal>

#include "energymeter.h"

namespace
{
    /* Seconds. The fast followers have to see a kick come back within a beat;
       the slow ones have to sit still through a bar, or a level would change
       on every fill. */
    constexpr double LOUD_FAST = 0.30;
    constexpr double LOUD_SLOW = 3.0;
    constexpr double BASS_FAST = 0.35;
    constexpr double BASS_SLOW = 3.0;

    /* How long without signal before what was learned is thrown away: the gap
       between two songs is the end of what the ceiling was measured on. */
    constexpr double FORGET_AFTER = 4.0;

    /* The low end counts as carrying a track once it has been there this
       long, as gone once it has been missing this long, and as back when it
       returns after at least that. */
    constexpr double CARRYING_AFTER = 6.0;
    constexpr double GONE_AFTER = 1.5;
    constexpr double PRESENT_ABOVE = 0.55;
    constexpr double ABSENT_BELOW = 0.30;

    double decibels(double magnitude)
    {
        return 20.0 * std::log10(magnitude + 1e-9);
    }

    void follow(double &state, double target, double seconds, double tau)
    {
        state += (1.0 - std::exp(-seconds / tau)) * (target - state);
    }

    double against(double value, double ceiling, double span)
    {
        return qBound(0.0, (value - (ceiling - span)) / span, 1.0);
    }
}

EnergyMeter::EnergyMeter()
{
}

void EnergyMeter::reset()
{
    m_primed = false;
    m_energy = 0.5;
    m_bassNorm = 0.5;
    m_loudNorm = 0.5;
    m_level = Mid;
    m_silentFor = 0.0;
    m_heardFor = 0.0;
    m_bassUpFor = 0.0;
    m_bassDownFor = 0.0;
    m_bassWasCarrying = false;
    m_drop = false;
    m_break = false;
}

void EnergyMeter::push(const QVector<double> &bands, quint32 power, double seconds)
{
    if (bands.isEmpty() || seconds <= 0.0)
        return;

    /* The lowest quarter of the bands: with the capture's sixteen, log-spaced
       from 40 Hz, that is 40 to 134 Hz -- a kick and the bass under it. */
    const int count = bands.size();
    const int lows = qMax(1, count / 4);

    double sum = 0.0;
    double lowSum = 0.0;
    for (int i = 0; i < count; i++)
    {
        sum += bands.at(i);
        if (i < lows)
            lowSum += bands.at(i);
    }

    /* The capture gates silence itself and sends zeros, so nothing here has
       to decide where the noise floor is. */
    if (power == 0 && sum <= 1e-9)
    {
        m_silentFor += seconds;
        if (m_silentFor >= FORGET_AFTER && m_primed)
        {
            const double silentFor = m_silentFor;
            reset();
            m_silentFor = silentFor;
        }
        return;
    }

    m_silentFor = 0.0;
    m_heardFor += seconds;

    /* Magnitudes are followed as magnitudes and turned into decibels after,
       never the other way round. A kick is a tenth of a second of low end and
       four tenths of none: averaged in decibels, the "none" -- a hundred dB
       down -- outvotes the kick, and a four-on-the-floor reads as having no
       low end at all. A synthetic track found that; real ones hide it behind
       a bassline that never quite stops. */
    const double loud = sum / count;
    const double bass = lowSum / lows;

    if (m_primed == false)
    {
        m_loudFast = m_loudSlow = loud;
        m_bassFast = m_bassSlow = bass;
        m_primed = true;
    }

    follow(m_loudFast, loud, seconds, LOUD_FAST);
    follow(m_loudSlow, loud, seconds, LOUD_SLOW);
    follow(m_bassFast, bass, seconds, BASS_FAST);
    follow(m_bassSlow, bass, seconds, BASS_SLOW);

    const double loudDb = decibels(m_loudSlow);
    const double bassDb = decibels(m_bassSlow);

    if (settled() == false)
    {
        /* Too little to compare with. The ceilings start a little above what
           the first seconds were: whatever opens a set is assumed to have
           something louder coming, so it reads as the middle until either
           that arrives or enough time passes to say this was it. Calling
           every intro "high" is worse than saying nothing. */
        m_loudCeiling = loudDb + headroomDb;
        m_bassCeiling = bassDb + headroomDb;
        m_loudNorm = 0.5;
        m_bassNorm = 0.5;
        m_energy = 0.5;
        m_level = Mid;
        return;
    }

    /* Up at once, down slowly: one loud section sets what "full" means for the
       minutes after it, and a quiet one does not get promoted to full just
       because nothing louder has played for a while. */
    m_loudCeiling = qMax(m_loudCeiling - ceilingDecayDb * seconds, loudDb);
    m_bassCeiling = qMax(m_bassCeiling - ceilingDecayDb * seconds, bassDb);

    const double loudNorm = against(loudDb, m_loudCeiling, loudSpanDb);
    m_loudNorm = loudNorm;
    m_bassNorm = against(bassDb, m_bassCeiling, bassSpanDb);

    /* The lesser of the two. Either one alone is fooled; a section is only as
       full as whichever it has less of. */
    m_energy = qMin(loudNorm, m_bassNorm);

    switch (m_level)
    {
    case High:
        if (m_energy < highAbove - hysteresis)
            m_level = m_energy < lowBelow - hysteresis ? Low : Mid;
        break;
    case Low:
        if (m_energy > lowBelow + hysteresis)
            m_level = m_energy > highAbove + hysteresis ? High : Mid;
        break;
    default:
        if (m_energy > highAbove + hysteresis)
            m_level = High;
        else if (m_energy < lowBelow - hysteresis)
            m_level = Low;
        break;
    }

    /* The low end, fast, for the two events. */
    const double bassNow = against(decibels(m_bassFast), m_bassCeiling, bassSpanDb);
    const double loudNow = against(decibels(m_loudFast), m_loudCeiling, loudSpanDb);

    if (bassNow >= PRESENT_ABOVE)
    {
        /* Back after being away, and loud with it: a single kick in the
           middle of a breakdown is a fill, not a drop. */
        if (m_bassDownFor >= GONE_AFTER && loudNow >= 0.6)
            m_drop = true;

        m_bassDownFor = 0.0;
        m_bassUpFor += seconds;
        if (m_bassUpFor >= CARRYING_AFTER)
            m_bassWasCarrying = true;
    }
    else if (bassNow <= ABSENT_BELOW)
    {
        m_bassDownFor += seconds;
        if (m_bassDownFor >= GONE_AFTER)
        {
            if (m_bassWasCarrying)
            {
                m_break = true;
                m_bassWasCarrying = false;
            }
            m_bassUpFor = 0.0;
        }
    }
}

bool EnergyMeter::takeDrop()
{
    const bool was = m_drop;
    m_drop = false;
    return was;
}

bool EnergyMeter::takeBreak()
{
    const bool was = m_break;
    m_break = false;
    return was;
}
