/*
  OrchidLights
  virtualconsole.h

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

#ifndef VIRTUALCONSOLE_H
#define VIRTUALCONSOLE_H

#include <climits>
#include <QStringList>
#include <QString>
#include <QVector>
#include <QPair>
#include <QRect>

/**
 * A read-only view of the Virtual Console stored in a project.
 *
 * QLC+ keeps the Virtual Console outside Doc, and this daemon preserves that
 * section of the file verbatim rather than modelling it. This parses the very
 * same preserved XML into something the web interface can render -- reading
 * only, so the file still goes back out exactly as it came in.
 *
 * Note what the geometry means: QLC+ lays widgets out in absolute pixels on the
 * canvas the show was designed on, typically 1920x1080. Scaling that down to a
 * phone produces buttons nobody can hit in the dark. The coordinates are
 * carried through so the interface can group widgets into rows and reflow them,
 * which is the whole point of the exercise.
 */
struct VcWidget
{
    QString type;        //!< frame, button, slider, label, speeddial, ...

    /** QLC+ omits the ID attribute entirely rather than writing a sentinel, so
     *  "absent" and "zero" are different things and zero is a real id. */
    bool hasId = false;
    quint32 id = 0;

    QString caption;
    QRect geometry;

    /** Multipage frames: whether pages wrap around, the external controls
     *  that turn them, and the named shortcuts. */
    bool pagesLoop = false;
    bool hasNextPageInput = false;
    quint32 nextPageUniverse = 0;
    quint32 nextPageChannel = 0;
    bool hasPrevPageInput = false;
    quint32 prevPageUniverse = 0;
    quint32 prevPageChannel = 0;
    QVector<QPair<int, QString>> pageShortcuts;

    /** Cue list: what its side fader does ("None" | "Crossfade" | "Steps"). */
    QString sideFaderMode;

    /** XY pad presets: a recallable position, or a function to fire. */
    struct PadPreset
    {
        int id = 0;
        QString type;     //!< "Position" | "EFX" | "Scene" | "FixtureGroup"
        QString name;
        quint32 functionId = UINT_MAX;
        double x = -1;    //!< normalised 0..1, -1 when the preset has none
        double y = -1;
    };
    QVector<PadPreset> padPresets;

    /** Which page of a multipage frame this widget belongs to. Written only
     *  when non-zero; ignoring it draws every page superimposed. */
    int page = 0;

    /* Frames. A frame holds other widgets, and may page through them: its
       children each name their page in @Page. */
    int pages = 0;          //!< 0 when the frame is not multipage
    int currentPage = 0;
    bool showHeader = true; //!< a header-less frame is an invisible grouping
    bool collapsed = false;

    QString background;  //!< "#rrggbb", empty when the widget has no colour set
    QString foreground;

    /** QFont::toString(), empty when the widget uses the default. */
    QString font;
    /** "None", "Sunken" or "Raised", empty when unset. */
    QString frameStyle;

    /** The external control bound to this widget: a MIDI note, an OSC message,
     *  a fader on a wing. The universe is an *input* universe, which is a
     *  different numbering from the DMX universes the fixtures live in. */
    bool hasInput = false;
    quint32 inputUniverse = 0;
    quint32 inputChannel = 0;

    /** Custom feedback values for the bound control (a MIDI LED's off/on).
     *  The file only writes them when they differ from 0/255. */
    uchar feedbackLower = 0;
    uchar feedbackUpper = 255;

    /** The keyboard shortcut bound to this widget (QKeySequence text, e.g.
     *  "Ctrl+F1"), empty when none. */
    QString key;

    /** How a slider draws: "Knob" for the round one, empty for the default. */
    QString sliderStyle;

    /** Adjust-mode slider: the function whose attribute this fader turns.
     *  UINT_MAX when none. */
    quint32 adjustFunction = UINT_MAX;
    int adjustAttribute = 0;

    /** A clock's agenda: functions fired at a time of day, on chosen days.
     *  weekFlags: bit 0 = Monday .. bit 6 = Sunday, 0 = every day; bit 7 =
     *  repeat. Times are seconds into the day; stop -1 = none. */
    struct ClockSchedule
    {
        quint32 functionId = UINT_MAX;
        int startTime = 0;
        int stopTime = -1;
        int weekFlags = 0;
    };
    QVector<ClockSchedule> schedules;

    /** Function a button drives, or the one a playback slider rides. */
    bool hasFunction = false;
    quint32 functionId = 0;

    /** What a button does when pressed: Toggle, Flash, Blackout or StopAll.
     *  Empty for everything else. */
    QString action;

    /** Flash buttons: whether the flash overrides running functions, and
     *  whether it forces LTP. Attributes of the <Action> element. */
    bool flashOverride = false;
    bool flashForceLTP = false;

    /** Startup intensity: the level a button starts its function at, when
     *  enabled. Percent, as the file stores it. */
    bool startupIntensityEnabled = false;
    int startupIntensity = 100;

    /* Sliders. QLC+ has three kinds and they do entirely different things:
       Level drives fixture channels directly, Playback rides a function's
       intensity, and Submaster scales other widgets. */
    QString sliderMode;          //!< "level", "playback", "submaster", empty otherwise
    int low = 0;                 //!< bottom of the slider's range
    int high = 255;
    int value = 0;               //!< the value stored in the project
    bool hasValue = false;       //!< whether the project stored one at all

    /** Fixture and channel pairs a level slider writes to. */
    QVector<QPair<quint32, quint32>> levelChannels;

    /** Cue list: the chaser it steps through. A cue list is a chaser plus
     *  next/previous, which is how a show is actually run. */
    bool hasChaser = false;
    quint32 chaserId = 0;

    /**
     * XY pad: the heads it steers, and how much of their travel it may use.
     *
     * The limits are fractions of each head's full range and they are not
     * decoration -- a pad set to the front half of the stage must not swing a
     * lamp into the audience because a phone screen is a different shape.
     */
    struct PadHead
    {
        quint32 fixtureId = 0;
        int head = 0;
        double xMin = 0.0, xMax = 1.0;
        double yMin = 0.0, yMax = 1.0;
        bool xReverse = false;
        bool yReverse = false;
    };
    QVector<PadHead> padHeads;

    /** Where the pad was left, 0..1 on each axis. */
    double padX = 0.0;
    double padY = 0.0;

    /**
     * Matrix widget: the presets it can apply to the RGB matrix it drives.
     *
     * A colour preset drops a stored colour into one of the algorithm's five
     * slots; an animation preset swaps the algorithm, carrying whatever script
     * properties were stored with it. The properties are not decoration -- an
     * animation applied without them is a different animation.
     */
    struct MatrixPreset
    {
        int id = 0;
        QString type;      //!< Color1..Color5, Color1Reset.., Animation, Image, Text
        QString color;     //!< "#rrggbb", colour presets only
        QString resource;  //!< algorithm or file name, for the rest
        QVector<QPair<QString, QString>> properties;
    };
    QVector<MatrixPreset> matrixPresets;

    /** Whether the widget recomputes the colour ramp as soon as a preset is
     *  applied, rather than at the next cycle. */
    bool instantApply = false;

    /**
     * Audio triggers: the bars an incoming spectrum drives.
     *
     * One bar per frequency band, plus a volume bar for the signal as a whole.
     * A bar does one of three things as its band rises: hold a set of DMX
     * channels at its level, start a function above its high threshold and stop
     * it below the low one, or drive another widget.
     *
     * The thresholds are what make it usable rather than a light show that
     * flickers with the room noise.
     */
    struct AudioBar
    {
        QString name;
        int type = 0;        //!< 0 none, 1 DMX, 2 function, 3 widget
        int index = 0;       //!< which band, or the volume bar
        bool isVolume = false;
        int minThreshold = 0;
        int maxThreshold = 255;
        int divisor = 1;

        quint32 functionId = 0;
        quint32 targetWidgetId = 0;
        QVector<QPair<quint32, quint32>> dmxChannels;  //!< fixture, channel
    };
    QVector<AudioBar> audioBars;

    /** How many spectrum bands the widget was built for. The capture has to be
     *  asked for exactly this many or the frames do not line up. */
    int audioBands = 0;

    /** Clock: "stopwatch", "countdown" or "clock", and its target time. */
    QString clockType;
    int clockTime = 0;

    /* Speed dials. Each entry names a function and, for each of its three
       speeds, a multiplier index into QLC+'s table. Index 0 is None, meaning
       "leave that speed alone" -- which is why a dial that looks like it should
       change a fade often only changes a duration. */
    struct SpeedTarget
    {
        quint32 functionId = 0;
        int fadeIn = 0;
        int fadeOut = 0;
        int duration = 0;
    };
    QVector<SpeedTarget> speedTargets;

    /**
     * A speed dial's external controls: tap, multiply, divide and reset, each
     * with its own <Input ID>.
     *
     * Four bindings on one widget, so they cannot live in the single-binding
     * fields above -- reading them into those made the last one win, and three
     * of the four vanished. On a show that runs on tap tempo, the tap was one
     * of the three.
     */
    struct SpeedInput
    {
        int id = 0;             //!< 1 tap, 2 multiply, 3 divide, 4 reset
        quint32 universe = 0;
        quint32 channel = 0;
    };
    QVector<SpeedInput> speedInputs;
    int speedMs = 0;       //!< the dial's stored position, in milliseconds
    int speedMin = 0;
    int speedMax = 10000;

    QVector<VcWidget> children;
};

namespace VirtualConsole
{
    /**
     * Parse the Virtual Console out of the preserved project sections.
     *
     * Returns false when the project has no Virtual Console at all, which is
     * perfectly normal -- plenty of shows are driven from the function list.
     */
    bool parse(const QStringList &preservedSections, VcWidget &root);

    /** The widget carrying this id, anywhere in the tree, or nullptr. */
    const VcWidget *find(const VcWidget &root, quint32 id);
}

#endif // VIRTUALCONSOLE_H
