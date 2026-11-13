/*
  OrchidLights
  autopilot.cpp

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

#include <QJsonArray>

#include "autopilot.h"
#include "enginehost.h"
#include "virtualconsole.h"
#include "widgetactions.h"

#include "function.h"
#include "doc.h"

namespace
{
    const AutoRule::Role STATES[] = {AutoRule::Look, AutoRule::Position, AutoRule::Color};

    /** Raised while the autopilot presses something, so the press is not
     *  mistaken for the operator's. */
    struct Acting
    {
        explicit Acting(bool &flag) : m_flag(flag), m_was(flag) { m_flag = true; }
        ~Acting() { m_flag = m_was; }
        bool &m_flag;
        bool m_was;
    };
}

AutoPilot::AutoPilot(EngineHost *engine, MusicClock *clock, AutoRules *rules, QObject *parent)
    : QObject(parent)
    , m_engine(engine)
    , m_clock(clock)
    , m_rules(rules)
{
    Q_ASSERT(engine != nullptr);
    Q_ASSERT(clock != nullptr);
    Q_ASSERT(rules != nullptr);

    /* A seed from outside makes a run repeatable, which is what lets a test
       say which look comes second. */
    bool seeded = false;
    const uint seed = qEnvironmentVariable("ORCHID_AUTO_SEED").toUInt(&seeded);
    m_random = seeded ? QRandomGenerator(seed) : QRandomGenerator::securelySeeded();

    connect(clock, &MusicClock::moment, this, &AutoPilot::onMoment);
    connect(clock, &MusicClock::silenceChanged, this, &AutoPilot::onSilence);
    connect(rules, &AutoRules::changed, this, &AutoPilot::onRulesChanged);
    connect(engine, &EngineHost::projectReplaced, this, &AutoPilot::onProjectReplaced);

    applyClockSettings();
}

bool AutoPilot::roleFromLayerName(const QString &name, AutoRule::Role &role)
{
    return AutoRule::roleFromName(name, role);
}

void AutoPilot::applyClockSettings()
{
    const AutoSettings settings = m_rules->settings();
    m_clock->setMeter(settings.beatsPerBar, settings.barsPerPhrase);
    m_clock->setSilenceAfter(m_armed ? settings.silenceAfter : 0);
}

void AutoPilot::setArmed(bool armed)
{
    if (armed == m_armed)
        return;

    m_armed = armed;

    if (armed)
    {
        /* Nothing can be decided without a beat. Arming a desk whose metronome
           is off turns it on rather than arming something that will never
           act. */
        if (m_clock->source() == MusicClock::None)
        {
            QString ignored;
            m_clock->setSource(MusicClock::Internal, ignored);
        }

        /* Whatever was true of the layers the last time is not now. What is
           already running is adopted on the first bar line, not replaced. */
        for (Layer &layer : m_layers)
        {
            layer.current = UINT_MAX;
            layer.previous = UINT_MAX;
            layer.since = m_clock->bars();
            layer.heldUntil = 0;
            layer.forceNext = false;
        }
        m_tempo.heldUntil = 0;
        m_lastDialMs = 0;
        m_parked = false;

        /* Somebody just pressed AUTO and is looking at the rig. Waiting for
           the next bar line to put the first look up is two seconds of
           wondering whether the button did anything. */
        m_justArmed = true;

        applyClockSettings();
        m_clock->setListening(true);
    }
    else
    {
        /* Disarming leaves the desk as it is -- the look that is up stays up,
           and the operator carries on from there. Only what would otherwise
           be stranded goes: an accent is held by the autopilot's own count,
           and with nobody counting it would stay lit for good. */
        dropAccents();

        if (m_parked)
        {
            const quint32 parkedOn = m_rules->settings().silenceFunction;
            if (parkedOn != UINT_MAX)
            {
                Acting acting(m_acting);
                WidgetActions::stopFunction(m_engine, parkedOn);
            }
            m_parked = false;
        }

        applyClockSettings();
        m_clock->setListening(false);
    }

    emit changed();
}

bool AutoPilot::layerEnabled(AutoRule::Role role) const
{
    const Layer &layer = m_layers[int(role)];
    if (layer.enabledOverride >= 0)
        return layer.enabledOverride == 1;
    return m_rules->settings().layer(role).enabled;
}

bool AutoPilot::tempoEnabled() const
{
    if (m_tempo.enabledOverride >= 0)
        return m_tempo.enabledOverride == 1;
    return m_rules->settings().tempo.enabled;
}

bool AutoPilot::setLayerEnabled(const QString &name, bool enabled)
{
    if (name == QStringLiteral("tempo"))
    {
        m_tempo.enabledOverride = enabled ? 1 : 0;
        emit changed();
        return true;
    }

    AutoRule::Role role = AutoRule::Look;
    if (roleFromLayerName(name, role) == false)
        return false;

    Layer &layer = m_layers[int(role)];
    layer.enabledOverride = enabled ? 1 : 0;

    /* Switched off, the layer is the operator's: what is up stays up, and the
       autopilot forgets it was ever its own. Accents are the exception, for
       the same reason as on disarming. */
    if (enabled == false)
    {
        layer.current = UINT_MAX;
        if (role == AutoRule::Accent)
            dropAccents();
    }
    else
    {
        layer.heldUntil = 0;
        layer.since = m_clock->bars();
    }

    emit changed();
    return true;
}

bool AutoPilot::next(const QString &name)
{
    if (name.isEmpty())
    {
        for (AutoRule::Role role : STATES)
        {
            m_layers[int(role)].forceNext = true;
            m_layers[int(role)].heldUntil = 0;
        }
        emit changed();
        return true;
    }

    AutoRule::Role role = AutoRule::Look;
    if (roleFromLayerName(name, role) == false || role == AutoRule::Accent)
        return false;

    /* Asking the autopilot to move on is giving the layer back to it. */
    m_layers[int(role)].forceNext = true;
    m_layers[int(role)].heldUntil = 0;
    emit changed();
    return true;
}

void AutoPilot::noteManual(quint32 functionId)
{
    if (m_armed == false || m_acting)
        return;

    /* Which layer was touched. The function's own rule says; failing that,
       the company it keeps: an unmarked button inside the solo frame of the
       looks replaces a look, whatever the rules know about it. */
    AutoRule::Role role = AutoRule::Look;
    bool found = false;

    if (m_rules->hasRule(functionId))
    {
        role = m_rules->rule(functionId).role;
        found = true;
    }
    else
    {
        for (quint32 sibling : m_engine->soloSiblings(functionId))
        {
            if (m_rules->hasRule(sibling))
            {
                role = m_rules->rule(sibling).role;
                found = true;
                break;
            }
        }
    }

    if (found == false)
        return;

    const int hold = m_rules->settings().manualHold;
    if (hold <= 0)
        return;

    Layer &layer = m_layers[int(role)];
    const bool wasHeld = layer.heldUntil > m_clock->bars();
    layer.heldUntil = m_clock->bars() + hold;
    layer.current = UINT_MAX;
    layer.forceNext = false;

    if (wasHeld == false)
        emit changed();
}

void AutoPilot::noteManualTempo()
{
    if (m_armed == false || m_acting)
        return;

    const int hold = m_rules->settings().manualHold;
    if (hold <= 0)
        return;

    m_tempo.heldUntil = m_clock->bars() + hold;
    m_lastDialMs = 0;
    emit changed();
}

void AutoPilot::noteStopAll()
{
    /* A panic button that is undone two bars later is not a panic button. */
    if (m_acting == false)
        setArmed(false);
}

void AutoPilot::onRulesChanged()
{
    applyClockSettings();

    /* A rule that went takes its place in the layers with it. */
    for (AutoRule::Role role : STATES)
    {
        Layer &layer = m_layers[int(role)];
        if (layer.current != UINT_MAX
            && (m_rules->hasRule(layer.current) == false
                || m_rules->rule(layer.current).role != role))
        {
            layer.current = UINT_MAX;
        }
    }

    emit changed();
}

void AutoPilot::onProjectReplaced()
{
    /* Another show. Nothing armed over the last one means anything here, and
       the function ids in the layers now name other things. */
    m_accents.clear();
    m_parked = false;
    for (Layer &layer : m_layers)
        layer = Layer();
    m_tempo = Layer();

    if (m_armed)
    {
        m_armed = false;
        m_clock->setListening(false);
    }
    applyClockSettings();
    emit changed();
}

void AutoPilot::onSilence(bool silent)
{
    if (m_armed == false)
        return;

    const quint32 parkOn = m_rules->settings().silenceFunction;
    Acting acting(m_acting);

    if (silent)
    {
        /* The music stopped. Everything the layers hold comes down, and the
           one function the designer chose for the gap -- house lights, a slow
           wash -- goes up in its place. */
        m_parked = true;
        dropAccents();
        for (AutoRule::Role role : STATES)
            leave(role);

        if (parkOn != UINT_MAX)
            WidgetActions::startFunction(m_engine, parkOn);
    }
    else if (m_parked)
    {
        m_parked = false;
        if (parkOn != UINT_MAX)
            WidgetActions::stopFunction(m_engine, parkOn);

        for (AutoRule::Role role : STATES)
            m_layers[int(role)].since = m_clock->bars();
    }

    emit changed();
}

/*****************************************************************************
 * Deciding
 *****************************************************************************/

bool AutoPilot::isUp(AutoRule::Role role, quint32 functionId) const
{
    const Function *function = m_engine->doc()->function(functionId);
    if (function == nullptr)
        return false;

    /* A colour is laid over the rig, not run: the engine's flash overlay,
       latched. Only a scene has one; anything else falls back to running. */
    if (role == AutoRule::Color && function->type() == Function::SceneType)
        return m_engine->isOverrideLatched(functionId);

    return function->isRunning();
}

quint32 AutoPilot::choose(AutoRule::Role role, const QList<quint32> &pool)
{
    if (pool.isEmpty())
        return UINT_MAX;
    if (pool.size() == 1)
        return pool.first();

    const Layer &layer = m_layers[int(role)];

    if (role != AutoRule::Accent && m_rules->settings().layer(role).sequence)
    {
        /* The next one after what is up, in id order, round again at the
           end: what a bank of palettes is expected to do. */
        const quint32 after = layer.current != UINT_MAX ? layer.current : layer.previous;
        if (after != UINT_MAX)
        {
            for (quint32 id : pool)
            {
                if (id > after)
                    return id;
            }
        }
        return pool.first();
    }

    /* By weight, and not straight back to where it just came from: with three
       looks, A B A B is the pattern a draw falls into and the one that looks
       least like anybody is choosing. */
    QList<quint32> draw = pool;
    if (draw.size() > 1)
        draw.removeAll(layer.previous);

    int total = 0;
    for (quint32 id : draw)
        total += m_rules->rule(id).weight;

    int ticket = int(m_random.bounded(quint32(qMax(1, total))));
    for (quint32 id : draw)
    {
        ticket -= m_rules->rule(id).weight;
        if (ticket < 0)
            return id;
    }
    return draw.last();
}

void AutoPilot::leave(AutoRule::Role role)
{
    for (quint32 id : m_rules->functionsOf(role))
    {
        if (isUp(role, id) == false)
            continue;

        if (role == AutoRule::Color)
            WidgetActions::releaseFunction(m_engine, id);
        else
            WidgetActions::stopFunction(m_engine, id);
    }

    m_layers[int(role)].current = UINT_MAX;
}

void AutoPilot::enter(AutoRule::Role role, quint32 functionId,
                      const MusicClock::Moment &moment)
{
    Layer &layer = m_layers[int(role)];
    Acting acting(m_acting);

    /* Everything else of this layer comes down, whoever put it up. A solo
       frame would do the same for what is inside it; a show whose looks are
       not in one must not end up with two of them running. */
    const auto others = [&](bool before) {
        for (quint32 id : m_rules->functionsOf(role))
        {
            if (id == functionId || isUp(role, id) == false)
                continue;
            if (role == AutoRule::Color)
                WidgetActions::releaseFunction(m_engine, id);
            else if (before == false)
                WidgetActions::stopFunction(m_engine, id);
        }
    };

    if (role == AutoRule::Color)
    {
        others(true);
        WidgetActions::overrideFunction(m_engine, functionId);
    }
    else
    {
        /* The new one first: both land on the same tick, and in this order a
           fade out has something to cross into. */
        WidgetActions::startFunction(m_engine, functionId);
        others(false);
    }

    layer.previous = layer.current;
    layer.current = functionId;
    layer.since = moment.bars;
    layer.forceNext = false;
}

void AutoPilot::decide(AutoRule::Role role, const MusicClock::Moment &moment)
{
    Layer &layer = m_layers[int(role)];

    if (layerEnabled(role) == false || layer.heldUntil > moment.bars)
        return;

    const QList<quint32> ruled = m_rules->functionsOf(role);
    if (ruled.isEmpty())
        return;

    /* What is actually up, which is not always what was put up: a chaser that
       ran once and ended, a palette released from a phone, a look somebody
       started while the layer was theirs. */
    if (layer.current == UINT_MAX || isUp(role, layer.current) == false)
    {
        layer.current = UINT_MAX;
        for (quint32 id : ruled)
        {
            if (isUp(role, id))
            {
                layer.current = id;
                layer.since = moment.bars;
                break;
            }
        }
    }

    const bool empty = layer.current == UINT_MAX;
    const AutoRule current = empty ? AutoRule() : m_rules->rule(layer.current);
    const int held = int(moment.bars - layer.since);
    const int level = 1 << int(moment.level);

    /* A drop or a break first: a function marked for exactly that moment
       takes it, whatever the hold of what is up says. */
    QList<quint32> pool;
    if (moment.drop || moment.breakdown)
    {
        for (quint32 id : ruled)
        {
            const AutoRule rule = m_rules->rule(id);
            if (id == layer.current || (rule.energy & level) == 0)
                continue;
            if ((moment.drop && rule.enter == AutoRule::Drop)
                || (moment.breakdown && rule.enter == AutoRule::Break))
            {
                pool.append(id);
            }
        }
    }

    if (pool.isEmpty())
    {
        const bool misfit = empty == false && (current.energy & level) == 0;
        const bool expired = empty == false && current.holdMax > 0 && held >= current.holdMax;
        const bool must = empty || misfit || expired || layer.forceNext;

        if (must == false && held < current.holdMin)
            return;

        /* When something has to change, any line will do; when the hold has
           merely run out, the candidate's own line is waited for. */
        const bool onPhrase = moment.phraseStart || moment.section || moment.drop
                              || moment.breakdown;
        const bool onSection = moment.section || moment.drop || moment.breakdown;

        for (quint32 id : ruled)
        {
            const AutoRule rule = m_rules->rule(id);
            if (id == layer.current || (rule.energy & level) == 0)
                continue;

            bool eligible = false;
            switch (rule.enter)
            {
            case AutoRule::Bar:
                eligible = true;
                break;
            case AutoRule::Phrase:
                eligible = must || onPhrase;
                break;
            case AutoRule::Section:
                eligible = must || onSection;
                break;
            default:
                break;  // drop and break are only themselves
            }

            if (eligible)
                pool.append(id);
        }

        if (pool.isEmpty())
        {
            if (role == AutoRule::Look)
            {
                /* A rig with no look is a dark rig. With nothing up and
                   nothing marked for this level, the level is ignored:
                   something is better than nothing. */
                if (empty)
                {
                    for (quint32 id : ruled)
                    {
                        const AutoRule::Enter line = m_rules->rule(id).enter;
                        if (line != AutoRule::Drop && line != AutoRule::Break)
                            pool.append(id);
                    }
                }
            }
            else if (misfit)
            {
                /* A colour or a position with nothing marked for this level
                   is the designer saying "none here": the look's own. */
                Acting acting(m_acting);
                leave(role);
            }

            if (pool.isEmpty())
            {
                layer.forceNext = false;
                return;
            }
        }
    }

    enter(role, choose(role, pool), moment);
}

void AutoPilot::dropAccents()
{
    if (m_accents.isEmpty())
        return;

    Acting acting(m_acting);
    for (auto it = m_accents.constBegin(); it != m_accents.constEnd(); ++it)
        WidgetActions::unflashFunction(m_engine, it.key());
    m_accents.clear();
    m_layers[int(AutoRule::Accent)].current = UINT_MAX;
}

void AutoPilot::accents(const MusicClock::Moment &moment)
{
    Layer &layer = m_layers[int(AutoRule::Accent)];

    /* What has had its bars comes off first, enabled or not: an accent laid
       before the layer was switched off still has to end. */
    for (auto it = m_accents.begin(); it != m_accents.end();)
    {
        if (moment.bars >= it.value())
        {
            Acting acting(m_acting);
            WidgetActions::unflashFunction(m_engine, it.key());
            it = m_accents.erase(it);
        }
        else
        {
            ++it;
        }
    }
    if (m_accents.isEmpty())
        layer.current = UINT_MAX;

    if (layerEnabled(AutoRule::Accent) == false || layer.heldUntil > moment.bars
        || m_accents.isEmpty() == false)
    {
        return;
    }

    /* An accent is for a moment and waits for exactly that moment: nothing is
       relaxed here, because nothing is missing while there is no accent. */
    const int level = 1 << int(moment.level);
    QList<quint32> pool;
    for (quint32 id : m_rules->functionsOf(AutoRule::Accent))
    {
        const AutoRule rule = m_rules->rule(id);
        if ((rule.energy & level) == 0)
            continue;

        bool now = false;
        switch (rule.enter)
        {
        case AutoRule::Bar:
            now = true;
            break;
        case AutoRule::Phrase:
            now = moment.phraseStart;
            break;
        case AutoRule::Section:
            now = moment.section;
            break;
        case AutoRule::Drop:
            now = moment.drop;
            break;
        case AutoRule::Break:
            now = moment.breakdown;
            break;
        }
        if (now)
            pool.append(id);
    }

    const quint32 pick = choose(AutoRule::Accent, pool);
    if (pick == UINT_MAX)
        return;

    /* The engine's flash with override and forced LTP: over everything that
       runs, and gone without a trace when it comes off. */
    Acting acting(m_acting);
    WidgetActions::flashFunction(m_engine, pick, true, true);
    m_accents.insert(pick, moment.bars + qMax(1, m_rules->rule(pick).holdMin));
    layer.previous = layer.current;
    layer.current = pick;
    layer.since = moment.bars;
}

void AutoPilot::tempo(const MusicClock::Moment &moment)
{
    if (tempoEnabled() == false || m_tempo.heldUntil > moment.bars)
        return;

    /* Only a tempo that has stopped moving. A dial that follows every guess
       of the tracker makes a chaser stumble, and one that is a little late is
       not something anybody sees. */
    const int bpm = m_clock->steadyBpm();
    if (bpm <= 0)
        return;

    const Layer &look = m_layers[int(AutoRule::Look)];
    const double speed = look.current != UINT_MAX && m_rules->hasRule(look.current)
                             ? m_rules->rule(look.current).speed
                             : 1.0;
    const int milliseconds = qRound(60000.0 / bpm / speed);

    /* Less than two in a hundred is the tracker breathing, not the DJ. */
    if (m_lastDialMs > 0 && qAbs(milliseconds - m_lastDialMs) * 50 < m_lastDialMs)
        return;

    VcWidget root;
    if (VirtualConsole::parse(m_engine->preservedSections(), root) == false)
        return;

    /* Every speed dial, set as a tap on the beat would set it: the dial's own
       multipliers decide what that means for each function it drives. */
    Acting acting(m_acting);
    QVector<const VcWidget *> pending{&root};
    while (pending.isEmpty() == false)
    {
        const VcWidget *widget = pending.takeLast();
        if (widget->type == QStringLiteral("speeddial") && widget->hasId)
        {
            if (m_engine->setSpeedDial(widget->id, milliseconds))
                emit dialSet(widget->id, milliseconds);
        }
        for (const VcWidget &child : widget->children)
            pending.append(&child);
    }

    m_lastDialMs = milliseconds;
}

void AutoPilot::onMoment(const MusicClock::Moment &moment)
{
    if (m_armed == false || (moment.barStart == false && m_justArmed == false))
        return;
    m_justArmed = false;

    if (m_parked == false)
    {
        const quint32 colour = m_layers[int(AutoRule::Color)].current;

        decide(AutoRule::Look, moment);

        /* A look started inside a solo frame drops the palettes of that frame
           -- that is the frame's rule, and right for a finger. Here the
           palette was the autopilot's own choice a moment ago, and the look
           changing under it is no reason to lose it: put it back. */
        if (colour != UINT_MAX && layerEnabled(AutoRule::Color)
            && m_layers[int(AutoRule::Color)].heldUntil <= moment.bars
            && m_rules->hasRule(colour) && isUp(AutoRule::Color, colour) == false)
        {
            Acting acting(m_acting);
            WidgetActions::overrideFunction(m_engine, colour);
        }

        decide(AutoRule::Position, moment);
        decide(AutoRule::Color, moment);
        accents(moment);
        tempo(moment);
    }

    /* Once a bar, whether or not anything moved: the countdowns on a screen
       are counted here. */
    emit changed();
}

QJsonObject AutoPilot::stateJson() const
{
    const qint64 now = m_clock->bars();

    const auto one = [&](AutoRule::Role role) {
        const Layer &layer = m_layers[int(role)];
        QJsonObject json;
        json["enabled"] = layerEnabled(role);
        json["current"] = layer.current == UINT_MAX ? QJsonValue() : QJsonValue(qint64(layer.current));
        json["bars"] = layer.current == UINT_MAX ? 0 : int(qMax<qint64>(0, now - layer.since));
        json["held"] = int(qMax<qint64>(0, layer.heldUntil - now));
        return json;
    };

    QJsonObject layers;
    layers["look"] = one(AutoRule::Look);
    layers["color"] = one(AutoRule::Color);
    layers["position"] = one(AutoRule::Position);
    layers["accent"] = one(AutoRule::Accent);

    QJsonObject tempoJson;
    tempoJson["enabled"] = tempoEnabled();
    tempoJson["held"] = int(qMax<qint64>(0, m_tempo.heldUntil - now));
    layers["tempo"] = tempoJson;

    QJsonObject json;
    json["armed"] = m_armed;
    json["parked"] = m_parked;
    json["layers"] = layers;
    return json;
}
