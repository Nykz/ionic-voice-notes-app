import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root',
})
export class StorageService {

  async setStorage(key: string, value: any) {
    await  Preferences.set({
      key,
      value: JSON.stringify(value),
    });
  }

  async getStorage(key: string): Promise<any> {
    const { value } = await Preferences.get({ key });
    return value ? JSON.parse(value) : null;
  }

  async removeStorage(key: string) {
    await Preferences.remove({ key });
  }

}
