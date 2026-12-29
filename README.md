# Lingo 2.0

**CodeAlpha Artificial Intelligence Internship · Task 1 · Language Translation Tool**

Lingo translates text across 131 languages. Try typing “Hello, how are you?” with automatic language detection and Urdu selected. Listen to the result, bookmark it or swap languages to translate it back.

![Lingo translating an English greeting into Urdu](demo.png)

## Run locally

Use Python 3.9+ and a modern browser. From the repository directory, run the following commands.

```sh
python -m pip install -r requirements.txt
python server.py
```

Open [localhost on port 8060](http://localhost:8060). Translation requires internet access. The local server handles translation and audio requests. Stop it with Ctrl+C.

## Using Lingo

- Search by language name, native name or code. Press Ctrl+Enter or Command+Enter to translate.
- Select the spoken language before using the microphone. Allow microphone access when prompted. With automatic detection, dictation uses the last detected language or the browser locale.
- Use the speaker to start or stop playback. A matching browser voice takes priority. The Python server can also provide Google Translate audio or local eSpeak NG synthesis.
- Switch between light and dark mode. History stores the last 30 translations. Bookmarks are separate. Remove an entry from either list with its × button.

## Testing

Download and open [QA.html](QA.html) in a browser to filter the language test report. Sample requests returned translations in both directions for 131 languages. The server provided decodable audio for 94 languages. The other 37 depend on installed voices. These checks cover sample responses and audio availability. Meaning and pronunciation can vary.

To check the interface, translate a phrase, copy it, save it, reload and reopen the bookmark. Try an empty input and text longer than 1,500 UTF-8 bytes to verify validation. Dictation depends on browser support and microphone permission.

## Implementation and privacy

The frontend uses HTML, CSS and JavaScript. The Python HTTP server calls unofficial Google Translate endpoints, whose availability and limits may change. The local speech worker uses [eSpeak NG](https://github.com/espeak-ng/espeak-ng) through espeakng-loader.

Translation requests send text to Google. Online playback and browser speech recognition can also send text or audio to their providers. Avoid confidential content. History, saved entries and theme preferences stay in browser storage.
