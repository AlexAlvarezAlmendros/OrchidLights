/*
  OrchidLights
  projectstyle.cpp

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

#include <QJsonDocument>
#include <QXmlStreamReader>
#include <QXmlStreamWriter>

#include "projectstyle.h"

namespace
{
    /* A guide is a few dozen knobs. Anything near this is not a guide, and a
       project file is not the place to find out what it is. */
    const int MaxBytes = 64 * 1024;

    /* The version of the guide format this daemon has been told about. A
       newer one is refused rather than kept: a client that wrote it expects
       the rest of the chain to understand it. */
    const int StyleVersion = 1;
}

bool ProjectStyle::setStyle(const QJsonObject &style, QString &errorMessage)
{
    if (style.isEmpty())
    {
        m_style = QJsonObject();
        return true;
    }

    const QJsonValue version = style.value(QStringLiteral("style"));
    if (version.isUndefined() == false && version.toInt(-1) != StyleVersion)
    {
        errorMessage = QStringLiteral("This daemon knows style guides of version %1, not %2")
                           .arg(StyleVersion)
                           .arg(version.toVariant().toString());
        return false;
    }

    if (QJsonDocument(style).toJson(QJsonDocument::Compact).size() > MaxBytes)
    {
        errorMessage = QStringLiteral("A style guide cannot be larger than %1 KB")
                           .arg(MaxBytes / 1024);
        return false;
    }

    m_style = style;
    return true;
}

bool ProjectStyle::isStyleSection(const QString &section)
{
    QXmlStreamReader reader(section);
    return reader.readNextStartElement() && reader.name() == KXMLOrchidStyle;
}

void ProjectStyle::load(QStringList &preservedSections)
{
    m_style = QJsonObject();

    for (int i = preservedSections.count() - 1; i >= 0; i--)
    {
        if (isStyleSection(preservedSections.at(i)) == false)
            continue;

        const QString section = preservedSections.takeAt(i);
        QXmlStreamReader reader(section);
        reader.readNextStartElement();
        const QString text = reader.readElementText();

        /* Through the same door as the API: a file edited by hand into
           something that is not a guide leaves the project without one
           rather than with a guide nobody can read. */
        const QJsonDocument json = QJsonDocument::fromJson(text.toUtf8());
        QString ignored;
        if (json.isObject())
            setStyle(json.object(), ignored);
    }
}

QString ProjectStyle::toXml() const
{
    if (m_style.isEmpty())
        return QString();

    QString xml;
    QXmlStreamWriter writer(&xml);
    writer.setAutoFormatting(true);
    writer.writeStartElement(KXMLOrchidStyle);
    writer.writeCharacters(
        QString::fromUtf8(QJsonDocument(m_style).toJson(QJsonDocument::Compact)));
    writer.writeEndElement();
    return xml;
}

QByteArray ProjectStyle::snapshot() const
{
    return m_style.isEmpty() ? QByteArray()
                             : QJsonDocument(m_style).toJson(QJsonDocument::Compact);
}

void ProjectStyle::restore(const QByteArray &snapshot)
{
    m_style = snapshot.isEmpty() ? QJsonObject() : QJsonDocument::fromJson(snapshot).object();
}
