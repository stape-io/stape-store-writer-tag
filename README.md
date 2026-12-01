# Stape Data Store Writer tag for Google Tag Manager Server Side

The **Stape Data Store Writer tag** saves data to the Stape Data Store, a persistent key-value database for sGTM.
The stored data in the Stape Data Store can be queried and retrieved later.

## Core Features

- Create new documents with auto-generated IDs or update existing ones.
- Includes all event data in the stored document.
- Allows adding or overriding data with custom fields.
- Supports both overwriting entire documents and merging data.
- Increments or decrements numeric fields atomically, e.g. to count orders or visits.

## Configuration

- **Document ID:** Specify a document to update it. Leave it empty to create a new document.
- **Add Event Data:** Check this to include all event data in your document.
- **Custom Data:** Add custom fields. These will override any fields with the same name from the event data.
- **Merge document keys:** When checked, the tag merges your data with the existing document. If unchecked, it overwrites the entire document.
- **Increment or decrement numeric fields:** Available when **Merge document keys** is checked. Check this to change up to 10 numeric fields by a whole number. For each field, set:
  - **Field Name:** The field to change. Use dot notation for nested fields (`stats.orders`). To target a field whose name contains a dot, wrap it in double quotes (`"a.b"`).
  - **Operation:** *Increment by* or *Decrement by*.
  - **Count:** A positive whole number, or a variable that returns one. Rows with an empty or non-whole-number count are ignored.
- **Stape Data Store Collection Name:** The name of the Stape Data Store collection to write to. Defaults to `default`.

## Increment and decrement

The Stape Data Store applies each change atomically, so requests sent at the same time don't overwrite each other's counts.

- A field or document that doesn't exist yet starts from `0`.
- A field that holds anything other than a number (text, boolean, object, list) is left unchanged.
- **Written value first, then the count.** If the same field is also written in the request (by Custom Data, Event Data or the timestamp), the written value is the starting point and the count is applied to it. For example, writing `orders: 10` and incrementing `orders` by `1` stores `11` on every request, so that field does not keep counting. If the written value is not a number, the field keeps the written value and the count is not applied. A value typed directly in **Field Value** is text, so use a variable that returns a number instead.
- **Only with Merge document keys.** Without it the whole document is overwritten on every request, so a counter would start again from `0`. The option is hidden until Merge document keys is checked.
- Up to 10 fields per request. This is a Stape Data Store limit: a request with more is rejected as a whole, including the written data, so the tag accepts at most 10 rows.

## Useful Resources

- [How to use the Stape Data Store Writer tag](https://stape.io/helpdesk/documentation/stape-store-feature#how-to-use-the-stape-store-writer-tag)

## Open Source

The **Stape Data Store Writer Tag for GTM Server Side** is developed and maintained by [Stape Team](https://stape.io/) under the Apache 2.0 license.

### GTM Gallery Status
🟢 [Listed](https://tagmanager.google.com/gallery/#/owners/stape-io/templates/stape-store-writer-tag)
