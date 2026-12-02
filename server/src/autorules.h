/*
  OrchidLights
  autorules.h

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

#ifndef AUTORULES_H
#define AUTORULES_H

#include <QStringList>
#include <QJsonObject>
#include <QJsonArray>
#include <QObject>
#include <QMap>

class Function;
class Doc;

/** The element this daemon adds to a .qxw to remember the autopilot. */
#define KXMLOrchidAuto QStringLiteral("OrchidLightsAuto")

/**
 * What a function is to the autopilot: which layer it belongs to, when it may
 * play, and how it comes in.
 */
struct AutoRule
{
    enum Role { Look, Color, Position, Accent };

    /** The line in the music a function may come in on. Each one also accepts
     *  everything after it up to Section: a function allowed in on any bar is
     *  allowed in on a phrase. Drop and Break are only themselves. */
    enum Enter { Bar, Phrase, Section, Drop, Break };

    enum EnergyBit { LowBit = 1, MidBit = 2, HighBit = 4, AnyEnergy = 7 };

    Role role = Look;
    int energy = AnyEnergy;
    Enter enter = Phrase;

    /** Bars. It stays at least holdMin, and is changed by holdMax even when
     *  the music offered no line to change on; 0 is no limit. For an accent,
     *  holdMin is how long it lasts. */
    int holdMin = 8;
    int holdMax = 32;

    /** Its share of the draw against the other candidates, 1..10. */
    int weight = 1;

    /** Tempo while it plays, as a multiple of the beat: 0.25 .. 4. */
    double speed = 1.0;

    static AutoRule defaults(Role role);

    static QString roleName(Role role);
    static bool roleFromName(const QString &name, Role &role);
    static QString enterName(Enter enter);
    static bool enterFromName(const QString &name, Enter &enter);

    QJsonObject toJson(quint32 functionId) const;

    /** Read a rule. A missing field takes the role's default, so a rule can be
     *  as short as its role; a field that is there and wrong is refused, with
     *  what would have been accepted. */
    static bool fromJson(const QJsonObject &json, AutoRule &rule, QString &errorMessage);
};

/** What the autopilot needs to know about the whole show. */
struct AutoSettings
{
    struct Layer
    {
        bool enabled = true;
        bool sequence = false;  //!< in order instead of by weighted draw
    };

    int beatsPerBar = 4;
    int barsPerPhrase = 8;

    /** Bars a layer is left alone after the operator presses something in it. */
    int manualHold = 16;

    Layer look;
    Layer color;
    Layer position;
    Layer accent;
    Layer tempo;

    /** Seconds without music before the show is parked, 0 never; and the
     *  function left running while it is, if any. */
    int silenceAfter = 0;
    quint32 silenceFunction = UINT_MAX;

    AutoSettings();

    bool isDefault() const;
    QJsonObject toJson() const;

    /** Lay a JSON object over these settings. What it does not mention stays;
     *  what it mentions wrongly is refused and nothing is changed. */
    bool merge(const QJsonObject &json, const Doc *doc, QString &errorMessage);

    const Layer &layer(AutoRule::Role role) const;
};

/**
 * The autopilot's rules, and where they live in the project.
 *
 * A rule belongs to a function, and a function's element in the .qxw is
 * written by the engine: adding an attribute there is changing a format that
 * QLC+ reads. So the rules live in a section of their own, keyed by function
 * id like everything else in the file. Verified the same way as the console
 * layout: QLC+ reports an unknown tag and loads the show.
 *
 * The same asymmetry applies -- saving from QLC+ drops the section -- and one
 * more that the layout does not have. Doc hands out the lowest free id, so a
 * rule left behind by a deleted function would be inherited by the next one
 * created. A rule goes when its function goes; undo brings both back.
 *
 * Kept as a model, not as preserved text: the console's undo swaps the
 * preserved sections wholesale, and rules that lived among them would be
 * swept back by undoing an unrelated widget.
 */
class AutoRules : public QObject
{
    Q_OBJECT

public:
    explicit AutoRules(Doc *doc, QObject *parent = nullptr);

    bool hasRule(quint32 functionId) const { return m_rules.contains(functionId); }
    AutoRule rule(quint32 functionId) const { return m_rules.value(functionId); }
    QList<quint32> functions() const { return m_rules.keys(); }

    /** The functions with a rule in this layer, in id order. */
    QList<quint32> functionsOf(AutoRule::Role role) const;

    void setRule(quint32 functionId, const AutoRule &rule);
    void removeRule(quint32 functionId);

    AutoSettings settings() const { return m_settings; }
    void setSettings(const AutoSettings &settings);

    void clear();

    QJsonArray rulesJson() const;

    /* ---- the wire ------------------------------------------------------- */

    /** Read a rule out of a request body. Here, and not in the route, so the
     *  names a client may send are written in one place. */
    static bool parseRule(const QJsonObject &body, AutoRule &rule, QString &errorMessage);

    /** Lay a request body over the settings as they stand. */
    bool parseSettings(const QJsonObject &body, AutoSettings &settings,
                       QString &errorMessage) const;

    /** A role for every function that has no rule yet. */
    QJsonArray suggestions() const;

    /* ---- the project file ---------------------------------------------- */

    static bool isAutoSection(const QString &section);

    /** Take our section out of a project's preserved sections and read it.
     *  Rules for functions the project does not have are dropped. */
    void load(QStringList &preservedSections);

    /** The section to write, empty when there is nothing to say. */
    QString toXml() const;

    /* ---- undo ----------------------------------------------------------- */

    /** A rule as bytes, empty when the function has none. */
    QByteArray ruleSnapshot(quint32 functionId) const;
    void restoreRule(quint32 functionId, const QByteArray &snapshot);

    QByteArray settingsSnapshot() const;
    void restoreSettings(const QByteArray &snapshot);

    /* ---- suggestions ---------------------------------------------------- */

    /**
     * What a function looks like it is, from what it writes.
     *
     * A scene that touches only colour is a colour; only pan and tilt, a
     * position; only the shutter, an accent. Everything else is a look. A
     * guess for the designer to accept or change, and stored either way: a
     * colour scene somebody means as a look is their call.
     */
    static AutoRule::Role suggestRole(const Doc *doc, const Function *function);

signals:
    void changed();

private:
    Doc *m_doc = nullptr;
    QMap<quint32, AutoRule> m_rules;
    AutoSettings m_settings;
};

#endif // AUTORULES_H
