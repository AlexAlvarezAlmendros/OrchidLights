/*
  OrchidLights
  autopilot.h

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

#ifndef AUTOPILOT_H
#define AUTOPILOT_H

#include <QRandomGenerator>
#include <QJsonObject>
#include <QObject>
#include <QHash>

#include "musicclock.h"
#include "autorules.h"

class EngineHost;

/**
 * The autopilot: on every bar line, decides what each layer of the show
 * should be playing, from the rules the designer gave the functions.
 *
 * It invents nothing. A function without a rule does not exist for it, and
 * everything it does goes through WidgetActions -- the same door as a finger
 * on a button or a pad on a MIDI wing -- so a solo frame stays solo, a
 * palette lands over the look instead of mixing with it, and every screen
 * sees a button light that the autopilot pressed.
 *
 * Three rules it holds itself to:
 *
 *  - The operator wins. A press in a layer takes that layer away from the
 *    autopilot for a while; the panic button disarms it. An autopilot that
 *    undoes what somebody just did by hand gets switched off for good.
 *  - It lives in the daemon, like the clock schedules: an automatic mode that
 *    stops when a browser closes is not automatic.
 *  - Armed is not saved. A daemon that starts moving lights on its own when a
 *    project loads is the same mistake as one that opens the microphone
 *    unasked.
 *
 * Arming is not an edit, and neither is anything decided while armed: the
 * undo ring covers the rules, not what they did.
 */
class AutoPilot : public QObject
{
    Q_OBJECT

public:
    AutoPilot(EngineHost *engine, MusicClock *clock, AutoRules *rules,
              QObject *parent = nullptr);

    bool armed() const { return m_armed; }
    void setArmed(bool armed);

    /**
     * A layer switched on or off for now, over what the project says.
     *
     * The operator's lever: "colours on automatic, the looks are mine". Not
     * saved, and forgotten when another project loads. False when there is no
     * such layer.
     */
    bool setLayerEnabled(const QString &layer, bool enabled);
    bool layerEnabled(AutoRule::Role role) const;
    bool tempoEnabled() const;

    /** Move on at the next bar line, whatever the hold says. An empty name is
     *  every layer. False when there is no such layer. */
    bool next(const QString &layer);

    /**
     * Somebody else started, stopped or laid this function.
     *
     * Called from WidgetActions, which is where every transport ends up. The
     * autopilot's own actions come through the same door and are told apart
     * by a flag it raises while it acts.
     */
    void noteManual(quint32 functionId);

    /** Somebody set a tempo by hand: the tempo layer steps back the same way. */
    void noteManualTempo();

    /** The panic button was pressed. */
    void noteStopAll();

    QJsonObject stateJson() const;

signals:
    /** Armed, a layer, or what a layer plays changed. */
    void changed();

    /** A speed dial was set from here; the feed tells the screens. */
    void dialSet(quint32 widgetId, int milliseconds);

private slots:
    void onMoment(const MusicClock::Moment &moment);
    void onSilence(bool silent);
    void onRulesChanged();
    void onProjectReplaced();

private:
    struct Layer
    {
        quint32 current = UINT_MAX;
        quint32 previous = UINT_MAX;
        qint64 since = 0;           //!< the bar it came in on
        qint64 heldUntil = 0;       //!< the operator has it until this bar
        bool forceNext = false;
        int enabledOverride = -1;   //!< -1 the project's, 0 off, 1 on
    };

    void decide(AutoRule::Role role, const MusicClock::Moment &moment);
    void accents(const MusicClock::Moment &moment);
    void tempo(const MusicClock::Moment &moment);

    void enter(AutoRule::Role role, quint32 functionId, const MusicClock::Moment &moment);
    void leave(AutoRule::Role role);
    quint32 choose(AutoRule::Role role, const QList<quint32> &pool);
    bool isUp(AutoRule::Role role, quint32 functionId) const;
    void dropAccents();
    void applyClockSettings();

    static bool roleFromLayerName(const QString &name, AutoRule::Role &role);

    EngineHost *m_engine = nullptr;
    MusicClock *m_clock = nullptr;
    AutoRules *m_rules = nullptr;

    bool m_armed = false;
    bool m_parked = false;      //!< silence: nothing is decided until music returns
    bool m_acting = false;      //!< the autopilot itself is pressing something
    bool m_justArmed = false;   //!< decide on the next beat, not the next bar

    Layer m_layers[4];
    Layer m_tempo;
    int m_lastDialMs = 0;

    /** Accents laid, and the bar each comes off on. */
    QHash<quint32, qint64> m_accents;

    QRandomGenerator m_random;
};

#endif // AUTOPILOT_H
