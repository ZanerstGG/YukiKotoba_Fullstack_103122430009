import { createContext } from 'react';

// Menyimpan status login (user, login, register, logout) supaya bisa dipakai di komponen mana saja
export const AuthContext = createContext(null);
