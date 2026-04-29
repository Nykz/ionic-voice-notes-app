import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonButtons,
  IonList,
  IonItem,
  IonBadge,
} from '@ionic/angular/standalone';
import { SpeechService } from '../services/speech.service';
import { addIcons } from 'ionicons';
import {
  chatbubbleOutline,
  mic,
  micCircleOutline,
  micOutline,
  moonOutline,
  play,
  list,
  documentTextOutline,
  playCircle,
  trash,
  save,
  stop,
} from 'ionicons/icons';
import { StorageService } from '../services/storage.service';

interface Note {
  id: string;
  title: string;
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonButtons,
    IonList,
    IonItem,
    IonBadge,
  ],
})
export class HomePage implements OnInit {
  showList = signal(false);
  savedNotes = signal<Note[]>([]);
  waveformBars = signal(
    Array.from({ length: 20 }, () => ({ height: Math.random() * 100 })),
  ); // Random heights for waveform visualization

  private waveformInterval: any;

  speech = inject(SpeechService);
  storage = inject(StorageService);

  constructor() {
    addIcons({
      moonOutline,
      micOutline,
      micCircleOutline,
      play,
      mic,
      chatbubbleOutline,
      list,
      documentTextOutline,
      playCircle,
      trash,
      save,
      stop,
    });

    effect(() => {
      if(!this.speech.isListening()) {
        this.stopWaveform();
      }
    });

    this.loadNotes();
  }

  async ngOnInit() {
    await this.speech.init();
  }

  async toggle() {
    if (this.speech.isListening()) {
      await this.speech.stop();
      this.stopWaveform();
    } else {
      await this.speech.start();
      this.startWaveform();
    }
  }

  toggleView() {
    this.showList.update((value) => !value);
  }

  saveNote() {
    if (this.speech.transcript()) {
      const note: Note = {
        id: Date.now().toString(),
        title: this.generateTitle(this.speech.transcript()),
        content: this.speech.transcript(),
        timestamp: new Date(),
      };
      this.savedNotes.update((notes) => [note, ...notes]);
      this.saveNotesToStorage();
      this.speech.transcript.set('');
    }
  }

  deleteNote(id: string) {
    this.savedNotes.update((notes) => notes.filter((note) => note.id !== id));
    this.saveNotesToStorage();
  }

  playNote(note: Note) {
    // For now, just show an alert. In a real app, you'd implement audio playback
    // alert(`Playing: ${note.title}`);
  }

  private startWaveform() {
    this.waveformInterval = setInterval(() => {
      this.waveformBars.update((bars) =>
        bars.map(() => ({ height: Math.random() * 100 + 20 })),
      );
    }, 200);
  }

  private stopWaveform() {
    if (this.waveformInterval) {
      clearInterval(this.waveformInterval);
      this.waveformBars.update((bars) => bars.map(() => ({ height: 20 })));
    }
  }

  private generateTitle(content: string): string {
    const words = content.split(' ').slice(0, 5);
    return (
      words.join(' ') + (words.length < content.split(' ').length ? '...' : '')
    );
  }

  private saveNotesToStorage() {
    this.storage.setStorage('voice-notes', this.savedNotes());
  }

  private loadNotes() {
    this.storage.getStorage('voice-notes').then((notes: Note[]) => {
      if (notes) {
        const parsedNotes = notes.map((note) => ({
          ...note,
          timestamp: new Date(note.timestamp),
        }));
        this.savedNotes.set(parsedNotes);
      }
    });
  }
}
