/*
  OrchidLights
  projectstyle.h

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

#ifndef PROJECTSTYLE_H
#define PROJECTSTYLE_H

#include <QByteArray>
#include <QJsonObject>
#include <QStringList>

#define KXMLOrchidStyle QStringLiteral("OrchidLightsStyle")

/**
 * The project's style guide: which guide it follows and what it changes.
 *
 * Kept as the JSON the client wrote and never interpreted here. What a knob
 * means, how guides inherit and what a value may be is decided in one place,
 * mcp/src/styles/, which runs in the browser and in the shell alike -- a
 * second copy of those rules in C++ would be the classic bug of two copies
 * that drift. The daemon keeps it, saves it, and undoes it.
 *
 * It lives in a section of its own in the .qxw, <OrchidLightsStyle>, the way
 * <OrchidLightsAuto> does: QLC+ warns that it does not know it and opens the
 * show anyway, but does not keep it when it saves.
 */
class ProjectStyle
{
public:
    /** The guide, or an empty object when the project has none. */
    const QJsonObject &style() const { return m_style; }

    /**
     * Replace it. An empty object removes it. Refused when it is not
     * something a guide can be: larger than a guide has any reason to be, or
     * carrying a version this daemon does not know.
     */
    bool setStyle(const QJsonObject &style, QString &errorMessage);

    void clear() { m_style = QJsonObject(); }

    /* ---- the project file ---------------------------------------------- */

    static bool isStyleSection(const QString &section);

    /** Take our section out of a project's preserved sections and read it. */
    void load(QStringList &preservedSections);

    /** The section to write, empty when the project has no guide. */
    QString toXml() const;

    /* ---- undo ----------------------------------------------------------- */

    QByteArray snapshot() const;
    void restore(const QByteArray &snapshot);

private:
    QJsonObject m_style;
};

#endif // PROJECTSTYLE_H
