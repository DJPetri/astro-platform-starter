import test from "node:test";
import assert from "node:assert/strict";
import events from "../src/data/events.json" with { type: "json" };
import { handler } from "../netlify/functions/create-upload-url.js";

const eventId = "test-upload-event";
const eventData = {
  title: "Test Event",
  date: "20990101",
  storageFolder: "test-event-folder",
};

const uploadRequest = (overrides = {}) => ({
  eventId,
  fileName: "foto.jpg",
  contentType: "image/jpeg",
  ...overrides,
});

const requestUpload = (body) => handler({
  httpMethod: "POST",
  body: JSON.stringify(body),
});

test("Upload-URLs sind an vorhandene Events gebunden", async (t) => {
  assert.equal(Object.hasOwn(events, eventId), false);
  events[eventId] = eventData;
  t.after(() => { delete events[eventId]; });

  const env = {
    IONOS_ENDPOINT: "https://s3.example.test",
    IONOS_ACCESS_KEY: "test-access-key",
    IONOS_SECRET_KEY: "test-secret-key",
    IONOS_BUCKET: "test-bucket",
  };
  for (const [key, value] of Object.entries(env)) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
  }

  await t.test("Vorhandenes Event erlaubt Upload ohne Login", async () => {
    const response = await requestUpload(uploadRequest());
    assert.equal(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.ok(body.key.startsWith("test-event-folder/20990101_test-event_"));
    assert.ok(body.key.endsWith(".jpg"));
    const url = new URL(body.uploadUrl);
    assert.equal(url.hostname, "s3.example.test");
    assert.equal(url.pathname, `/test-bucket/${body.key}`);
    assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
  });

  await t.test("Client kann Zielordner und Eventdaten nicht überschreiben", async () => {
    const response = await requestUpload(uploadRequest({
      storageFolder: "anderer-ordner",
      eventDate: "20000101",
      eventTitle: "Manipuliert",
    }));
    assert.equal(response.statusCode, 200);
    assert.ok(JSON.parse(response.body).key.startsWith("test-event-folder/20990101_test-event_"));
  });

  await t.test("Unbekannte Events und geerbte Objektschlüssel werden abgewiesen", async () => {
    for (const unknown of ["nicht-vorhanden", "__proto__", "constructor", "toString"]) {
      const response = await requestUpload(uploadRequest({ eventId: unknown }));
      assert.equal(response.statusCode, 404);
      assert.equal(JSON.parse(response.body).uploadUrl, undefined);
    }
  });

  await t.test("Fehlende oder ungültige Event-ID wird abgewiesen", async () => {
    for (const invalid of [undefined, null, "", "  ", 123, {}, []]) {
      const response = await requestUpload(uploadRequest({ eventId: invalid }));
      assert.equal(response.statusCode, 400);
    }
  });

  await t.test("Alte Anfragen mit lediglich einem Zielordner werden abgewiesen", async () => {
    const response = await requestUpload({
      storageFolder: eventData.storageFolder,
      eventDate: eventData.date,
      eventTitle: eventData.title,
      fileName: "foto.jpg",
      contentType: "image/jpeg",
    });
    assert.equal(response.statusCode, 400);
  });

  await t.test("Fehlerhaftes JSON wird abgewiesen", async () => {
    const response = await handler({ httpMethod: "POST", body: "{" });
    assert.equal(response.statusCode, 400);
  });

  await t.test("Andere HTTP-Methoden werden abgewiesen", async () => {
    const response = await handler({ httpMethod: "GET" });
    assert.equal(response.statusCode, 405);
  });

  await t.test("Nach Entfernen des Events entstehen keine neuen Upload-URLs", async () => {
    delete events[eventId];
    try {
      const response = await requestUpload(uploadRequest({
        storageFolder: eventData.storageFolder,
        eventDate: eventData.date,
        eventTitle: eventData.title,
      }));
      assert.equal(response.statusCode, 404);
      assert.equal(JSON.parse(response.body).uploadUrl, undefined);
    } finally {
      events[eventId] = eventData;
    }
  });
});
