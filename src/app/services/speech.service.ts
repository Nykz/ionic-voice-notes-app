import { Injectable, signal } from '@angular/core';
import { SpeechRecognition } from '@capawesome-team/capacitor-speech-recognition';

@Injectable({
  providedIn: 'root',
})
export class SpeechService {
  transcript = signal('');
  isListening = signal(false);
  isSupported = signal(true);
  private listenersInitialized = false;

  async init() {
    try {
      await SpeechRecognition.requestPermissions();
      this.registerListeners();
    } catch (error) {
      this.isSupported.set(false);
      console.error('SpeechRecognition init failed', error);
    }
  }

  async start() {
    if (!this.isSupported()) {
      return;
    }

    this.transcript.set('');
    this.isListening.set(true);

    try {
      await SpeechRecognition.startListening({
        language: 'en-US',
        silenceThreshold: 3000,
        enableFormatting: true,
      });
    } catch (error) {
      console.error('Start listening failed', error);
      this.isListening.set(false);
    }
  }

  async stop() {
    if (!this.isListening) {
      return;
    }

    try {
      await SpeechRecognition.stopListening();
    } catch (error) {
      console.error('Stop listening failed', error);
    } finally {
      this.isListening.set(false);
    }
  }

  private registerListeners() {
    if (this.listenersInitialized) {
      return;
    }

    SpeechRecognition.addListener('partialResult', (event: any) => {
      this.transcript.set(event.result);
    });

    SpeechRecognition.addListener('result', (event: any) => {
      this.transcript.set(event.result);
    });

    SpeechRecognition.addListener('end', () => {
      this.isListening.set(false);
    });

    SpeechRecognition.addListener('error', (event: any) => {
      console.warn('SpeechRecognition error', event);
      this.isListening.set(false);
    });

    this.listenersInitialized = true;
  }
}
