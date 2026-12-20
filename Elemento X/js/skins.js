(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  const CHARACTER_SKINS = [
    {
      id: 'ninja_gold',
      name: 'Ninja X',
      archetype: 'ninja',
      bodyColor: '#1e293b',
      trimColor: '#facc15',
      bellyColor: '#fef3c7',
      accentColor: '#facc15',
      visorColor: '#fde68a',
      eyeColor: '#0f172a',
      bootColor: '#0f172a'
    },
    {
      id: 'ninja_cyan',
      name: 'Rayo Azul',
      archetype: 'ninja',
      bodyColor: '#0284c7',
      trimColor: '#facc15',
      bellyColor: '#e0f2fe',
      accentColor: '#38bdf8',
      visorColor: '#fef9c3',
      eyeColor: '#0f172a',
      bootColor: '#0c4a6e'
    },
    {
      id: 'parrot',
      name: 'Loro Pro',
      archetype: 'parrot',
      bodyColor: '#16a34a',
      trimColor: '#2563eb',
      bellyColor: '#fef08a',
      accentColor: '#f97316',
      visorColor: '#fde047',
      eyeColor: '#0f172a',
      bootColor: '#ea580c'
    },
    {
      id: 'knight',
      name: 'Caballero',
      archetype: 'knight',
      bodyColor: '#64748b',
      trimColor: '#a855f7',
      bellyColor: '#e2e8f0',
      accentColor: '#f43f5e',
      visorColor: '#1e293b',
      eyeColor: '#38bdf8',
      bootColor: '#334155'
    },
    {
      id: 'wizard',
      name: 'Mago Arcano',
      archetype: 'wizard',
      bodyColor: '#7e22ce',
      trimColor: '#facc15',
      bellyColor: '#f3e8ff',
      accentColor: '#c084fc',
      visorColor: '#fde68a',
      eyeColor: '#0f172a',
      bootColor: '#3b0764'
    },
    {
      id: 'cyber',
      name: 'Bot Fuego',
      archetype: 'cyber',
      bodyColor: '#ea580c',
      trimColor: '#38bdf8',
      bellyColor: '#ffedd5',
      accentColor: '#38bdf8',
      visorColor: '#0f172a',
      eyeColor: '#38bdf8',
      bootColor: '#7c2d12'
    }
  ];

  // Extra lively bot variants so every lobby looks colorful and varied
  const BOT_SKIN_POOL = [
    {
      id: 'bot_pink_ninja',
      name: 'Cometa',
      archetype: 'ninja',
      bodyColor: '#db2777',
      trimColor: '#fbcfe8',
      bellyColor: '#fce7f3',
      accentColor: '#f472b6',
      visorColor: '#ffe4e6',
      eyeColor: '#0f172a',
      bootColor: '#831843'
    },
    {
      id: 'bot_teal_knight',
      name: 'Prisma',
      archetype: 'knight',
      bodyColor: '#0d9488',
      trimColor: '#facc15',
      bellyColor: '#ccfbf1',
      accentColor: '#2dd4bf',
      visorColor: '#134e4a',
      eyeColor: '#5eead4',
      bootColor: '#115e59'
    },
    {
      id: 'bot_red_ninja',
      name: 'Furia',
      archetype: 'ninja',
      bodyColor: '#dc2626',
      trimColor: '#facc15',
      bellyColor: '#fee2e2',
      accentColor: '#f87171',
      visorColor: '#fef3c7',
      eyeColor: '#0f172a',
      bootColor: '#7f1d1d'
    },
    {
      id: 'bot_indigo_wiz',
      name: 'Nebula',
      archetype: 'wizard',
      bodyColor: '#4f46e5',
      trimColor: '#38bdf8',
      bellyColor: '#e0e7ff',
      accentColor: '#818cf8',
      visorColor: '#e0f2fe',
      eyeColor: '#0f172a',
      bootColor: '#312e81'
    },
    {
      id: 'bot_lime_cyber',
      name: 'Trébol',
      archetype: 'cyber',
      bodyColor: '#059669',
      trimColor: '#fde047',
      bellyColor: '#d1fae5',
      accentColor: '#34d399',
      visorColor: '#064e3b',
      eyeColor: '#fde047',
      bootColor: '#065f46'
    },
    {
      id: 'bot_amber_parrot',
      name: 'Astro',
      archetype: 'parrot',
      bodyColor: '#d97706',
      trimColor: '#38bdf8',
      bellyColor: '#fef3c7',
      accentColor: '#ef4444',
      visorColor: '#fef08a',
      eyeColor: '#0f172a',
      bootColor: '#92400e'
    },
    ...CHARACTER_SKINS
  ];

  function getSkinById(id) {
    return CHARACTER_SKINS.find((s) => s.id === id) || CHARACTER_SKINS[0];
  }

  EX.CHARACTER_SKINS = CHARACTER_SKINS;
  EX.BOT_SKIN_POOL = BOT_SKIN_POOL;
  EX.getSkinById = getSkinById;
})(window);
