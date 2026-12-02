/*
  OrchidLights
  earbench.cpp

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

/*
 * What the desk would hear in a recording, measured faster than it plays.
 *
 *   ffmpeg -v error -i track.flac -f s16le -ac 1 -ar 44100 - | orchid-earbench [--series]
 *
 * The capture here is the engine's own -- same window, same bands, same beat
 * tracker -- with the sound card swapped for standard input, so what this
 * prints is what the daemon would have seen with that track on its line in.
 * It exists because the thresholds of the energy meter cannot be chosen by
 * thinking about them, and putting a song on every time one moves is how they
 * end up chosen by whoever got bored first.
 *
 * One line of JSON on standard output; with --series, one line per second of
 * audio before it.
 */

#include <clocale>
#include <cstdio>

#include <QCoreApplication>
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QVector>

#include <algorithm>

#include "audiocapture.h"
#include "energymeter.h"

class FileCapture final : public AudioCapture
{
public:
    FileCapture() : AudioCapture(nullptr) {}
    ~FileCapture() override { stop(); }

    void setVolume(qreal) override {}
    qint64 latency() const override { return 0; }

    double frameSeconds() const { return double(m_bufferSize) / double(m_sampleRate); }

protected:
    bool initialize() override { return true; }
    void uninitialize() override {}
    void suspend() override {}
    void resume() override {}

    bool readAudio(int maxSize) override
    {
        const size_t got = fread(m_audioBuffer, sizeof(int16_t), size_t(maxSize), stdin);
        if (got < size_t(maxSize))
        {
            m_userStop = true;
            return false;
        }
        return true;
    }
};

int main(int argc, char **argv)
{
    QCoreApplication app(argc, argv);
    /* A name of its own, so the capture reads no saved sample rate or channel
       count from the desk's settings: the input here is always 44.1 kHz mono. */
    QCoreApplication::setOrganizationName(QStringLiteral("orchidlights-earbench"));
    QCoreApplication::setApplicationName(QStringLiteral("earbench"));

    /* Qt adopts the system locale, and with it a decimal comma in printf --
       which is not JSON. */
    setlocale(LC_NUMERIC, "C");

    const bool series = app.arguments().contains(QStringLiteral("--series"));

    FileCapture capture;
    EnergyMeter meter;

    /* The meter's tuning, movable from outside: finding these numbers is what
       this tool is for. */
    const auto tune = [](const char *name, double &value) {
        bool ok = false;
        const double asked = qEnvironmentVariable(name).toDouble(&ok);
        if (ok)
            value = asked;
    };
    tune("EAR_LOUD_SPAN", meter.loudSpanDb);
    tune("EAR_BASS_SPAN", meter.bassSpanDb);
    tune("EAR_HIGH_ABOVE", meter.highAbove);
    tune("EAR_LOW_BELOW", meter.lowBelow);
    tune("EAR_DECAY", meter.ceilingDecayDb);

    const double frame = capture.frameSeconds();
    double now = 0.0;

    QVector<double> beatTimes;
    QVector<int> beatBpms;
    QJsonArray drops;
    QJsonArray breaks;
    QJsonArray levels;
    double levelSeconds[3] = {0.0, 0.0, 0.0};
    int lastLevel = -1;
    int lastSecond = -1;
    int beatsThisSecond = 0;
    int lastBpm = 0;

    /* Direct: everything below runs on the capture thread, one frame at a
       time, which is the only reason none of it needs a lock. */
    QObject::connect(&capture, &AudioCapture::dataProcessed, &app,
                     [&](double *bands, int size, double, quint32 power) {
        if (size != 16)
            return;

        now += frame;
        meter.push(QVector<double>(bands, bands + size), power, frame);

        if (meter.takeDrop())
            drops.append(qRound(now * 10.0) / 10.0);
        if (meter.takeBreak())
            breaks.append(qRound(now * 10.0) / 10.0);

        if (meter.settled())
            levelSeconds[int(meter.level())] += frame;

        if (int(meter.level()) != lastLevel && meter.settled())
        {
            lastLevel = int(meter.level());
            QJsonObject change;
            change["t"] = qRound(now * 10.0) / 10.0;
            change["level"] = lastLevel;
            levels.append(change);
        }

        if (series && int(now) != lastSecond)
        {
            lastSecond = int(now);
            printf("{\"t\":%d,\"energy\":%.2f,\"bass\":%.2f,\"loud\":%.2f,"
                   "\"level\":%d,\"beats\":%d,\"bpm\":%d}\n",
                   lastSecond, meter.energy(), meter.bass(), meter.loudness(),
                   int(meter.level()),
                   beatsThisSecond, lastBpm);
            beatsThisSecond = 0;
        }
    }, Qt::DirectConnection);

    QObject::connect(&capture, &AudioCapture::beatDetected, &app, [&](int bpm) {
        beatTimes.append(now);
        beatBpms.append(bpm);
        beatsThisSecond++;
        lastBpm = bpm;
    }, Qt::DirectConnection);

    capture.registerBandsNumber(16);
    capture.wait();

    QJsonObject out;
    out["seconds"] = qRound(now);
    out["beats"] = beatTimes.size();

    if (beatTimes.isEmpty() == false)
    {
        out["firstBeatAt"] = qRound(beatTimes.first() * 10.0) / 10.0;

        QVector<int> sorted = beatBpms;
        std::sort(sorted.begin(), sorted.end());
        out["bpm"] = sorted.at(sorted.size() / 2);

        /* How steady the estimate was: the share of beats reported within two
           BPM of the median. A tracker that hops between a tempo and its
           double is right half the time and useless all of it. */
        int near = 0;
        for (int bpm : beatBpms)
        {
            if (qAbs(bpm - sorted.at(sorted.size() / 2)) <= 2)
                near++;
        }
        out["steady"] = qRound(100.0 * near / beatBpms.size());

        /* The longest stretch with music and no beat, which is what a chaser
           on beats would have sat still through. */
        double longest = 0.0;
        double gapAt = 0.0;
        for (int i = 1; i < beatTimes.size(); i++)
        {
            const double gap = beatTimes.at(i) - beatTimes.at(i - 1);
            if (gap > longest)
            {
                longest = gap;
                gapAt = beatTimes.at(i - 1);
            }
        }
        out["longestGap"] = qRound(longest * 10.0) / 10.0;
        out["longestGapAt"] = qRound(gapAt);

        /* And how many gaps a flywheel would have had to bridge. */
        const double period = 60.0 / qMax(1, sorted.at(sorted.size() / 2));
        int stumbles = 0;
        for (int i = 1; i < beatTimes.size(); i++)
        {
            if (beatTimes.at(i) - beatTimes.at(i - 1) > 1.5 * period)
                stumbles++;
        }
        out["gaps"] = stumbles;
    }

    const double heard = levelSeconds[0] + levelSeconds[1] + levelSeconds[2];
    if (heard > 0.0)
    {
        QJsonArray share;
        for (double seconds : levelSeconds)
            share.append(qRound(100.0 * seconds / heard));
        out["levelShare"] = share;
    }
    out["levelChanges"] = levels.size();
    out["levels"] = levels;
    out["drops"] = drops;
    out["breaks"] = breaks;

    printf("%s\n", QJsonDocument(out).toJson(QJsonDocument::Compact).constData());
    return 0;
}
