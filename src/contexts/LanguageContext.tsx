import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'es' | 'fr' | 'de' | 'pt';

interface Translations {
  [key: string]: {
    [key: string]: string;
  };
}

const translations: Translations = {
  en: {
    'app.title': 'Queue Management System',
    'nav.overview': 'Overview',
    'nav.queues': 'Queues',
    'nav.analytics': 'Analytics',
    'nav.settings': 'Settings',
    'nav.signOut': 'Sign Out',
    'queue.create': 'Create Queue',
    'queue.name': 'Queue Name',
    'queue.description': 'Description',
    'queue.capacity': 'Max Capacity',
    'queue.waitTime': 'Estimated Wait Time',
    'queue.active': 'Active',
    'customer.add': 'Add Customer',
    'customer.name': 'Customer Name',
    'customer.email': 'Email',
    'customer.phone': 'Phone',
    'customer.notes': 'Notes',
    'customer.priority': 'Priority',
    'customer.position': 'Position',
    'customer.status': 'Status',
    'status.waiting': 'Waiting',
    'status.serving': 'Serving',
    'status.completed': 'Completed',
    'status.cancelled': 'Cancelled',
    'priority.normal': 'Normal',
    'priority.high': 'High',
    'priority.urgent': 'Urgent',
    'action.save': 'Save',
    'action.cancel': 'Cancel',
    'action.delete': 'Delete',
    'action.edit': 'Edit',
    'action.export': 'Export',
    'notification.whatsapp': 'WhatsApp',
    'notification.sms': 'SMS',
    'notification.email': 'Email',
    'history.title': 'Customer History',
    'staff.title': 'Staff Management',
    'public.title': 'Queue Display',
    'public.yourPosition': 'Your Position',
    'public.estimatedWait': 'Estimated Wait',
    'public.minutes': 'minutes',
    'auth.signIn': 'Sign In',
    'auth.signUp': 'Sign Up',
    'auth.email': 'Email',
    'auth.password': 'Password',
  },
  es: {
    'app.title': 'Sistema de Gestión de Colas',
    'nav.overview': 'Resumen',
    'nav.queues': 'Colas',
    'nav.analytics': 'Análisis',
    'nav.settings': 'Configuración',
    'nav.signOut': 'Cerrar Sesión',
    'queue.create': 'Crear Cola',
    'queue.name': 'Nombre de Cola',
    'queue.description': 'Descripción',
    'queue.capacity': 'Capacidad Máxima',
    'queue.waitTime': 'Tiempo de Espera Estimado',
    'queue.active': 'Activo',
    'customer.add': 'Agregar Cliente',
    'customer.name': 'Nombre del Cliente',
    'customer.email': 'Correo Electrónico',
    'customer.phone': 'Teléfono',
    'customer.notes': 'Notas',
    'customer.priority': 'Prioridad',
    'customer.position': 'Posición',
    'customer.status': 'Estado',
    'status.waiting': 'Esperando',
    'status.serving': 'Atendiendo',
    'status.completed': 'Completado',
    'status.cancelled': 'Cancelado',
    'priority.normal': 'Normal',
    'priority.high': 'Alta',
    'priority.urgent': 'Urgente',
    'action.save': 'Guardar',
    'action.cancel': 'Cancelar',
    'action.delete': 'Eliminar',
    'action.edit': 'Editar',
    'action.export': 'Exportar',
    'notification.whatsapp': 'WhatsApp',
    'notification.sms': 'SMS',
    'notification.email': 'Correo',
    'history.title': 'Historial de Clientes',
    'staff.title': 'Gestión de Personal',
    'public.title': 'Pantalla de Cola',
    'public.yourPosition': 'Tu Posición',
    'public.estimatedWait': 'Espera Estimada',
    'public.minutes': 'minutos',
    'auth.signIn': 'Iniciar Sesión',
    'auth.signUp': 'Registrarse',
    'auth.email': 'Correo',
    'auth.password': 'Contraseña',
  },
  fr: {
    'app.title': 'Système de Gestion de File d\'Attente',
    'nav.overview': 'Aperçu',
    'nav.queues': 'Files',
    'nav.analytics': 'Analyses',
    'nav.settings': 'Paramètres',
    'nav.signOut': 'Se Déconnecter',
  },
  de: {
    'app.title': 'Warteschlangen-Management-System',
    'nav.overview': 'Übersicht',
    'nav.queues': 'Warteschlangen',
    'nav.analytics': 'Analysen',
    'nav.settings': 'Einstellungen',
    'nav.signOut': 'Abmelden',
  },
  pt: {
    'app.title': 'Sistema de Gerenciamento de Filas',
    'nav.overview': 'Visão Geral',
    'nav.queues': 'Filas',
    'nav.analytics': 'Análises',
    'nav.settings': 'Configurações',
    'nav.signOut': 'Sair',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('language') as Language;
    return stored || 'en';
  });

  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
