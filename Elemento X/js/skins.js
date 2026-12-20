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

  const CUSTOM_AVATAR_KEY = 'elementoX_custom_avatar_v2';

  const RESET_STORAGE_KEYS = [
    'elementoX_adventure_v2',
    'elementoX_adventure_v1',
    'elementoX_practice_progress_v1',
    'elementoX_arcade_scores_v1',
    'elementoX_last_arcade_name_v1',
    'elementoX_skip_tutorial_v1',
    'elementoX_custom_avatar_v1',
    CUSTOM_AVATAR_KEY
  ];

  const AVATAR_PALETTE = [
    '#f8fafc', '#0f172a', '#ef4444', '#f97316', '#facc15', '#22c55e',
    '#16a34a', '#06b6d4', '#0284c7', '#6366f1', '#9333ea', '#ec4899',
    '#92400e', '#64748b'
  ];

  const DEFAULT_CUSTOM_AVATAR = {
    presetId: 'custom',
    archetype: 'base',
    // 5 independent customizable zones: Torso, Piernas, Rostro, Pies, Manos (inicia en avatar blanco)
    torsoStyle: 'classic',
    bodyColor: '#f8fafc',
    torsoAccentColor: '#e2e8f0',
    legsStyle: 'shorts',
    legsColor: '#f8fafc',
    trimColor: '#cbd5e1',
    rostroStyle: 'circle_happy',
    visorColor: '#ffffff',
    faceShape: 'circle',
    outlineColor: '#0f172a',
    outlineWidth: 2.6,
    patternStyle: 'solid',
    footStyle: 'sneakers',
    footColor: '#f8fafc',
    handStyle: 'bean4',
    handColor: '#f8fafc',
    eyeStyle: 'oval',
    eyeColor: '#0f172a',
    mouthStyle: 'smile',
    mouthColor: '#0f172a',
    eyeItem: 'none',
    eyeItemColor: '#0f172a',
    handItem: 'none',
    handItemColor: '#38bdf8',
    headItem: 'none',
    headItemColor: '#ef4444',
    dinoTail: 'none'
  };

  function makePreset(id, name, desc, overrides) {
    return { id, name, desc, cfg: { ...DEFAULT_CUSTOM_AVATAR, presetId: id, ...overrides } };
  }

  // Organized categories (original copyright-safe archetypes + real public-domain dinosaur species)
  const AVATAR_PRESET_CATEGORIES = [
    {
      id: 'base',
      label: '⚪ Base',
      items: [
        makePreset('base_white', 'Avatar Base', 'Lienzo blanco listo para diseñar desde cero.', {})
      ]
    },
    {
      id: 'clasicos',
      label: '🕹️ Juegos Clásicos',
      items: [
        makePreset('cls_fontanero', 'Fontanero', 'Clásico de plataformas con gorra roja y overol.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#ef4444', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#f8fafc', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'mustache', mouthColor: '#0f172a',
          headItem: 'cap', headItemColor: '#ef4444', handItem: 'wrench', handItemColor: '#cbd5e1'
        }),
        makePreset('cls_aventurero', 'Héroe Bosque', 'Explorador silencioso de túnica verde.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#92400e', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#92400e', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'serious', headItem: 'wizard_hat', headItemColor: '#16a34a',
          handItem: 'sword', handItemColor: '#38bdf8'
        }),
        makePreset('cls_velocista', 'Velocista Azul', 'Corredor supersónico de zapatillas rojas.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#38bdf8', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#f8fafc', footStyle: 'sneakers', footColor: '#ef4444',
          eyeStyle: 'fierce', eyeColor: '#16a34a', mouthStyle: 'smile',
          headItem: 'spikes', headItemColor: '#0284c7'
        }),
        makePreset('cls_arcade', 'Esfera Arcade', 'Ícono amarillo de los fichines.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#f97316', visorColor: '#facc15',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'boots', footColor: '#ef4444',
          eyeStyle: 'dot', eyeColor: '#0f172a', mouthStyle: 'roar', mouthColor: '#0f172a'
        }),
        makePreset('cls_rayito', 'Rayito Eléctrico', 'Mascota amarilla llena de chispa.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#92400e', visorColor: '#fef08a',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'kawaii', eyeColor: '#0f172a', mouthStyle: 'smile',
          headItem: 'ears', headItemColor: '#facc15', handItem: 'fireball', handItemColor: '#facc15'
        }),
        makePreset('cls_armadura', 'Cazadora Espacial', 'Traje blindado con visor de energía.', {
          archetype: 'cyber', bodyColor: '#f97316', trimColor: '#ef4444', visorColor: '#0f172a',
          handStyle: 'gloves', handColor: '#facc15', footStyle: 'boots', footColor: '#ef4444',
          eyeStyle: 'cyber', eyeColor: '#22c55e', mouthStyle: 'none',
          eyeItem: 'visor_glow', eyeItemColor: '#22c55e', headItem: 'helmet', headItemColor: '#f97316'
        }),
        makePreset('cls_exploradora', 'Exploradora', 'Arqueóloga ágil de acción y aventuras.', {
          archetype: 'base', bodyColor: '#06b6d4', trimColor: '#92400e', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#0f172a', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'serious', eyeItem: 'shades', eyeItemColor: '#0f172a',
          headItem: 'headband', headItemColor: '#92400e'
        }),
        makePreset('cls_nordico', 'Guerrero Esparta', 'Guerrero con marca carmesí y escudo.', {
          archetype: 'base', bodyColor: '#f8fafc', trimColor: '#ef4444', visorColor: '#e2e8f0',
          handStyle: 'gloves', handColor: '#92400e', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#ef4444', mouthStyle: 'serious',
          headItem: 'headband', headItemColor: '#ef4444', handItem: 'shield', handItemColor: '#64748b'
        }),
        makePreset('cls_cazatesoros', 'Cazatesoros', 'Aventurero carismático de mapas antiguos.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#92400e', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#fed7aa', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'cap', headItemColor: '#92400e'
        }),
        makePreset('cls_dojo', 'Luchador Dojo', 'Artista marcial con cinta roja.', {
          archetype: 'base', bodyColor: '#f8fafc', trimColor: '#0f172a', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#ef4444', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#0f172a', mouthStyle: 'serious',
          headItem: 'headband', headItemColor: '#ef4444'
        }),
        makePreset('cls_ninjafuego', 'Ninja Fuego', 'Guerrero enmascarado de llamas.', {
          archetype: 'ninja', bodyColor: '#0f172a', trimColor: '#facc15', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#facc15', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'mask', mouthColor: '#facc15',
          headItem: 'headband', headItemColor: '#facc15', handItem: 'fireball', handItemColor: '#f97316'
        }),
        makePreset('cls_ninjahielo', 'Ninja Hielo', 'Guerrero enmascarado de escarcha.', {
          archetype: 'ninja', bodyColor: '#0f172a', trimColor: '#06b6d4', visorColor: '#e0f2fe',
          handStyle: 'gloves', handColor: '#06b6d4', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#38bdf8', mouthStyle: 'mask', mouthColor: '#06b6d4',
          headItem: 'headband', headItemColor: '#06b6d4', handItem: 'iceball', handItemColor: '#38bdf8'
        }),
        makePreset('cls_bloque', 'Constructor Bloque', 'Aventurero creativo con pico.', {
          archetype: 'cyber', bodyColor: '#06b6d4', trimColor: '#6366f1', visorColor: '#fed7aa',
          handStyle: 'block', handColor: '#fed7aa', footStyle: 'stomp', footColor: '#64748b',
          eyeStyle: 'cyber', eyeColor: '#6366f1', mouthStyle: 'serious',
          handItem: 'pickaxe', handItemColor: '#38bdf8'
        })
      ]
    },
    {
      id: 'dinos_carnivoros',
      label: '🦖 Dinos Carnívoros',
      items: [
        makePreset('dino_trex', 'Tyrannosaurus rex', 'Depredador gigante de Norteamérica.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#facc15', visorColor: '#d9f99d',
          handStyle: 'claws', handColor: '#16a34a', footStyle: 'claws', footColor: '#14532d',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'crest', headItemColor: '#14532d'
        }),
        makePreset('dino_raptor', 'Velociraptor', 'Pequeño, ágil y con plumas.', {
          archetype: 'parrot', bodyColor: '#f97316', trimColor: '#92400e', visorColor: '#fef3c7',
          handStyle: 'claws', handColor: '#f97316', footStyle: 'claws', footColor: '#92400e',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'crest', headItemColor: '#ef4444'
        }),
        makePreset('dino_spino', 'Spinosaurus', 'Enorme vela dorsal y semiacuático.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#f97316', visorColor: '#bae6fd',
          handStyle: 'claws', handColor: '#0284c7', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'sail', headItemColor: '#f97316'
        }),
        makePreset('dino_giga', 'Giganotosaurus', 'Carnívoro gigante hallado en Argentina.', {
          archetype: 'base', bodyColor: '#ef4444', trimColor: '#0f172a', visorColor: '#fecaca',
          handStyle: 'claws', handColor: '#ef4444', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'spikes', headItemColor: '#0f172a'
        }),
        makePreset('dino_carno', 'Carnotaurus', 'Dos cuernos y brazos diminutos (Argentina).', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#ef4444', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'horns', headItemColor: '#f8fafc'
        }),
        makePreset('dino_allo', 'Allosaurus', 'Depredador dominante del Jurásico.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#ef4444', visorColor: '#e2e8f0',
          handStyle: 'claws', handColor: '#64748b', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#ef4444', mouthStyle: 'roar', headItem: 'crest', headItemColor: '#ef4444'
        }),
        makePreset('dino_dilo', 'Dilophosaurus', 'Dos crestas delgadas en su cabeza.', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#ec4899', visorColor: '#dcfce7',
          handStyle: 'claws', handColor: '#22c55e', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'frill', headItemColor: '#ec4899'
        }),
        makePreset('dino_bary', 'Baryonyx', 'Pescador con hocico alargado.', {
          archetype: 'base', bodyColor: '#06b6d4', trimColor: '#64748b', visorColor: '#cffafe',
          handStyle: 'claws', handColor: '#06b6d4', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'oval', eyeColor: '#facc15', mouthStyle: 'serious', headItem: 'crest', headItemColor: '#0284c7'
        })
      ]
    },
    {
      id: 'dinos_herbivoros',
      label: '🦕 Dinos Herbívoros',
      items: [
        makePreset('dino_tricera', 'Triceratops', 'Tres cuernos y gran gola ósea.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#facc15', visorColor: '#fef3c7',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'stomp', footColor: '#64748b',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'frill', headItemColor: '#facc15'
        }),
        makePreset('dino_stego', 'Stegosaurus', 'Placas dorsales y púas en la cola.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#f97316', visorColor: '#dcfce7',
          handStyle: 'normal', handColor: '#16a34a', footStyle: 'stomp', footColor: '#14532d',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'sail', headItemColor: '#f97316'
        }),
        makePreset('dino_ankylo', 'Ankylosaurus', 'Acorazado con mazo óseo.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#f97316', visorColor: '#e2e8f0',
          handStyle: 'block', handColor: '#64748b', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'serious', headItem: 'spikes', headItemColor: '#f97316'
        }),
        makePreset('dino_brachio', 'Brachiosaurus', 'Gigante de cuello muy largo.', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#0284c7', visorColor: '#dcfce7',
          handStyle: 'normal', handColor: '#22c55e', footStyle: 'stomp', footColor: '#16a34a',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#0284c7'
        }),
        makePreset('dino_diplo', 'Diplodocus', 'Muy largo con cola tipo látigo.', {
          archetype: 'base', bodyColor: '#06b6d4', trimColor: '#22c55e', visorColor: '#cffafe',
          handStyle: 'normal', handColor: '#06b6d4', footStyle: 'stomp', footColor: '#0284c7',
          eyeStyle: 'oval', mouthStyle: 'smile'
        }),
        makePreset('dino_argentino', 'Argentinosaurus', 'Uno de los titanes más pesados.', {
          archetype: 'base', bodyColor: '#6366f1', trimColor: '#facc15', visorColor: '#e0e7ff',
          handStyle: 'block', handColor: '#6366f1', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#facc15'
        }),
        makePreset('dino_patago', 'Patagotitan', 'Titán hallado en la Patagonia.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#f8fafc', visorColor: '#e0f2fe',
          handStyle: 'block', handColor: '#0284c7', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'crown', headItemColor: '#facc15'
        }),
        makePreset('dino_para', 'Parasaurolophus', 'Larga cresta tubular trasera.', {
          archetype: 'base', bodyColor: '#f97316', trimColor: '#22c55e', visorColor: '#ffedd5',
          handStyle: 'normal', handColor: '#f97316', footStyle: 'stomp', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#22c55e'
        }),
        makePreset('dino_iguano', 'Iguanodon', 'Con púas en sus pulgares.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#f8fafc', visorColor: '#dcfce7',
          handStyle: 'claws', handColor: '#f8fafc', footStyle: 'stomp', footColor: '#16a34a',
          eyeStyle: 'oval', mouthStyle: 'smile'
        }),
        makePreset('dino_pachy', 'Pachycephalosaurus', 'Cráneo grueso en forma de cúpula.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#f8fafc', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'fierce', mouthStyle: 'serious', headItem: 'dome', headItemColor: '#f8fafc'
        })
      ]
    },
    {
      id: 'dinos_omnivoros',
      label: '🪶 Dinos Omnívoros',
      items: [
        makePreset('dino_galli', 'Gallimimus', 'Muy veloz, similar a un avestruz.', {
          archetype: 'parrot', bodyColor: '#f97316', trimColor: '#facc15', visorColor: '#fef3c7',
          handStyle: 'claws', handColor: '#f97316', footStyle: 'claws', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#facc15'
        }),
        makePreset('dino_ovi', 'Oviraptor', 'Pico sin dientes y plumas.', {
          archetype: 'parrot', bodyColor: '#ec4899', trimColor: '#9333ea', visorColor: '#fce7f3',
          handStyle: 'claws', handColor: '#ec4899', footStyle: 'claws', footColor: '#9333ea',
          eyeStyle: 'kawaii', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#facc15'
        }),
        makePreset('dino_deino', 'Deinocheirus', 'Pico de pato, joroba y largas garras.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#64748b', visorColor: '#fed7aa',
          handStyle: 'claws', handColor: '#f8fafc', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'sail', headItemColor: '#64748b'
        })
      ]
    },
    {
      id: 'tv_movie',
      label: '🎬 Cine / TV',
      items: [
        makePreset('tv_mago', 'Mago', 'Sombrero estelar, gafas y varita.', {
          archetype: 'wizard', bodyColor: '#9333ea', trimColor: '#facc15', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#f8fafc', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'oval', eyeItem: 'glasses', eyeItemColor: '#facc15',
          headItem: 'wizard_hat', headItemColor: '#9333ea', handItem: 'wand', handItemColor: '#facc15'
        }),
        makePreset('tv_super', 'Superhéroe', 'Antifaz, fuerza y estilo clásico.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#ef4444', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#ef4444', footStyle: 'boots', footColor: '#ef4444',
          eyeStyle: 'fierce', eyeItem: 'domino', eyeItemColor: '#ef4444',
          mouthStyle: 'smile', handItem: 'shield', handItemColor: '#facc15'
        }),
        makePreset('tv_ninja', 'Ninja', 'Sigilo, cinta y máscara.', {
          archetype: 'ninja', bodyColor: '#0f172a', trimColor: '#ef4444', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#0f172a', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#ef4444', mouthStyle: 'mask', mouthColor: '#0f172a',
          headItem: 'headband', headItemColor: '#ef4444', handItem: 'sword', handItemColor: '#e2e8f0'
        })
      ]
    },
    {
      id: 'kart_pilotos',
      label: '🏎️ Pilotos Kart',
      items: [
        makePreset('kart_hongo', 'Hongo Piloto', 'Piloto de casco moteado rojo y blanco.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#facc15', visorColor: '#fed7aa',
          handStyle: 'gloves', handColor: '#f8fafc', footStyle: 'boots', footColor: '#92400e',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#ef4444'
        }),
        makePreset('kart_gorila', 'Gorila Piloto', 'Fuerte corredor con corbata roja.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#ef4444', visorColor: '#fed7aa',
          handStyle: 'block', handColor: '#92400e', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'fierce', mouthStyle: 'roar', headItem: 'crest', headItemColor: '#92400e'
        }),
        makePreset('kart_dinopiloto', 'Dino Piloto', 'Dinosaurio verde veloz de carreras.', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#f8fafc', visorColor: '#f8fafc',
          handStyle: 'normal', handColor: '#22c55e', footStyle: 'sneakers', footColor: '#f97316',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'crest', headItemColor: '#ef4444'
        })
      ]
    },
    {
      id: 'animales_tierra',
      label: '🐾 Animales',
      items: [
        makePreset('ani_perro', 'Perro', 'Leal y amigable.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#facc15', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'boots', footColor: '#64748b',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'ears', headItemColor: '#92400e'
        }),
        makePreset('ani_gato', 'Gato', 'Ágil y curioso.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#ec4899', visorColor: '#f1f5f9',
          handStyle: 'claws', handColor: '#64748b', footStyle: 'boots', footColor: '#f8fafc',
          eyeStyle: 'fierce', eyeColor: '#22c55e', mouthStyle: 'smile', headItem: 'ears', headItemColor: '#64748b'
        }),
        makePreset('ani_leon', 'León', 'El rey de la sabana.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#f97316', visorColor: '#fef3c7',
          handStyle: 'claws', handColor: '#facc15', footStyle: 'claws', footColor: '#92400e',
          eyeStyle: 'fierce', mouthStyle: 'roar', headItem: 'frill', headItemColor: '#92400e'
        }),
        makePreset('ani_elefante', 'Elefante', 'Gigante sabio y fuerte.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#cbd5e1', visorColor: '#e2e8f0',
          handStyle: 'block', handColor: '#64748b', footStyle: 'stomp', footColor: '#475569',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'frill', headItemColor: '#64748b'
        }),
        makePreset('ani_delfin', 'Delfín', 'Veloz e inteligente nadador.', {
          archetype: 'base', bodyColor: '#06b6d4', trimColor: '#f8fafc', visorColor: '#e0f2fe',
          handStyle: 'normal', handColor: '#06b6d4', footStyle: 'boots', footColor: '#0284c7',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'crest', headItemColor: '#0284c7'
        }),
        makePreset('ani_murcielago', 'Murciélago', 'Vuelo nocturno sigiloso.', {
          archetype: 'base', bodyColor: '#0f172a', trimColor: '#9333ea', visorColor: '#cbd5e1',
          handStyle: 'claws', handColor: '#0f172a', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'ears', headItemColor: '#0f172a'
        }),
        makePreset('ani_carpincho', 'Carpincho', 'Rey tranquilo del humedal (capibara).', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#22c55e', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'stomp', footColor: '#451a03',
          eyeStyle: 'dot', mouthStyle: 'serious', headItem: 'ears', headItemColor: '#92400e'
        }),
        makePreset('ani_oso', 'Oso pardo', 'Fuerte habitante del bosque.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#64748b', visorColor: '#fef3c7',
          handStyle: 'claws', handColor: '#92400e', footStyle: 'stomp', footColor: '#451a03',
          eyeStyle: 'oval', mouthStyle: 'roar', headItem: 'ears', headItemColor: '#78350f'
        }),
        makePreset('ani_canguro', 'Canguro', 'Saltador incansable.', {
          archetype: 'base', bodyColor: '#f97316', trimColor: '#fed7aa', visorColor: '#fef3c7',
          handStyle: 'gloves', handColor: '#ef4444', footStyle: 'sneakers', footColor: '#92400e',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'ears', headItemColor: '#f97316'
        }),
        makePreset('ani_caballo', 'Caballo', 'Noble y veloz galopador.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#f8fafc', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'stomp', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'serious', headItem: 'crest', headItemColor: '#0f172a'
        }),
        makePreset('ani_jirafa', 'Jirafa', 'Alta y elegante.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#92400e', visorColor: '#fef9c3',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'stomp', footColor: '#92400e',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'horns', headItemColor: '#92400e'
        })
      ]
    },
    {
      id: 'aves',
      label: '🦅 Aves',
      items: [
        makePreset('ani_aguila', 'Águila', 'Reina de las alturas.', {
          archetype: 'parrot', bodyColor: '#92400e', trimColor: '#f8fafc', visorColor: '#f8fafc',
          handStyle: 'claws', handColor: '#facc15', footStyle: 'claws', footColor: '#facc15',
          eyeStyle: 'fierce', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#f8fafc'
        }),
        makePreset('ani_pinguino', 'Pingüino', 'Nadador elegante del hielo.', {
          archetype: 'base', bodyColor: '#0f172a', trimColor: '#06b6d4', visorColor: '#f8fafc',
          handStyle: 'normal', handColor: '#0f172a', footStyle: 'boots', footColor: '#f97316',
          eyeStyle: 'kawaii', mouthStyle: 'beak'
        }),
        makePreset('ani_colibri', 'Colibrí', 'Pequeño, brillante y veloz.', {
          archetype: 'parrot', bodyColor: '#22c55e', trimColor: '#06b6d4', visorColor: '#dcfce7',
          handStyle: 'normal', handColor: '#06b6d4', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'kawaii', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#ec4899'
        }),
        makePreset('ani_buho', 'Búho', 'Sabio cazador nocturno.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#facc15', visorColor: '#fef3c7',
          handStyle: 'normal', handColor: '#92400e', footStyle: 'claws', footColor: '#facc15',
          eyeStyle: 'kawaii', eyeItem: 'glasses', eyeItemColor: '#facc15', mouthStyle: 'beak',
          headItem: 'ears', headItemColor: '#78350f'
        }),
        makePreset('ani_flamenco', 'Flamenco', 'Rosa vibrante de patas largas.', {
          archetype: 'base', bodyColor: '#ec4899', trimColor: '#f8fafc', visorColor: '#fce7f3',
          handStyle: 'normal', handColor: '#ec4899', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#ec4899'
        }),
        makePreset('ani_loro', 'Loro', 'Colorido y conversador.', {
          archetype: 'parrot', bodyColor: '#16a34a', trimColor: '#0284c7', visorColor: '#fef08a',
          handStyle: 'normal', handColor: '#0284c7', footStyle: 'claws', footColor: '#f97316',
          eyeStyle: 'oval', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#ef4444'
        }),
        makePreset('ani_avestruz', 'Avestruz', 'Corredor veloz sin vuelo.', {
          archetype: 'base', bodyColor: '#0f172a', trimColor: '#f8fafc', visorColor: '#fed7aa',
          handStyle: 'normal', handColor: '#f8fafc', footStyle: 'sneakers', footColor: '#ec4899',
          eyeStyle: 'kawaii', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#f8fafc'
        })
      ]
    },
    {
      id: 'reptiles_anfibios',
      label: '🐊 Reptiles y Anfibios',
      items: [
        makePreset('ani_cocodrilo', 'Cocodrilo', 'Acorazado de los ríos.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#14532d', visorColor: '#dcfce7',
          handStyle: 'claws', handColor: '#16a34a', footStyle: 'claws', footColor: '#14532d',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'roar', headItem: 'spikes', headItemColor: '#14532d'
        }),
        makePreset('ani_tortuga', 'Tortuga marina', 'Tranquila viajera del océano.', {
          archetype: 'base', bodyColor: '#16a34a', trimColor: '#06b6d4', visorColor: '#d9f99d',
          handStyle: 'normal', handColor: '#16a34a', footStyle: 'stomp', footColor: '#14532d',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#92400e'
        }),
        makePreset('ani_serpiente', 'Serpiente', 'Astuta y veloz (cobra/pitón).', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#facc15', visorColor: '#dcfce7',
          handStyle: 'normal', handColor: '#22c55e', footStyle: 'boots', footColor: '#14532d',
          eyeStyle: 'fierce', eyeColor: '#ef4444', mouthStyle: 'roar', headItem: 'frill', headItemColor: '#facc15'
        }),
        makePreset('ani_iguana', 'Iguana', 'Trepadora de cresta verde.', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#f97316', visorColor: '#dcfce7',
          handStyle: 'claws', handColor: '#22c55e', footStyle: 'claws', footColor: '#16a34a',
          eyeStyle: 'oval', mouthStyle: 'smile', headItem: 'sail', headItemColor: '#f97316'
        }),
        makePreset('ani_rana', 'Rana', 'Saltarina de los charcos.', {
          archetype: 'base', bodyColor: '#22c55e', trimColor: '#facc15', visorColor: '#dcfce7',
          handStyle: 'normal', handColor: '#22c55e', footStyle: 'claws', footColor: '#16a34a',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#22c55e'
        }),
        makePreset('ani_sapo', 'Sapo', 'Robusto guardián del jardín.', {
          archetype: 'base', bodyColor: '#92400e', trimColor: '#22c55e', visorColor: '#fef3c7',
          handStyle: 'block', handColor: '#92400e', footStyle: 'stomp', footColor: '#78350f',
          eyeStyle: 'dot', eyeColor: '#facc15', mouthStyle: 'serious'
        })
      ]
    },
    {
      id: 'acuaticos',
      label: '🦈 Acuáticos',
      items: [
        makePreset('ani_tiburon', 'Tiburón blanco', 'Depredador ágil del océano.', {
          archetype: 'base', bodyColor: '#64748b', trimColor: '#f8fafc', visorColor: '#f1f5f9',
          handStyle: 'normal', handColor: '#64748b', footStyle: 'boots', footColor: '#0284c7',
          eyeStyle: 'fierce', mouthStyle: 'roar', headItem: 'sail', headItemColor: '#64748b'
        }),
        makePreset('ani_caballitomar', 'Caballito de mar', 'Pequeño tesoro de coral.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#f97316', visorColor: '#fef9c3',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'boots', footColor: '#f97316',
          eyeStyle: 'kawaii', mouthStyle: 'beak', headItem: 'crest', headItemColor: '#f97316'
        }),
        makePreset('ani_dorado', 'Dorado', 'Tigre de los ríos sudamericanos.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#f97316', visorColor: '#fef08a',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'boots', footColor: '#f97316',
          eyeStyle: 'fierce', mouthStyle: 'roar', headItem: 'sail', headItemColor: '#f97316'
        }),
        makePreset('ani_mantarraya', 'Mantarraya', 'Planeadora serena del mar.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#0f172a', visorColor: '#e0f2fe',
          handStyle: 'normal', handColor: '#0284c7', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'dot', mouthStyle: 'smile', headItem: 'frill', headItemColor: '#0284c7'
        }),
        makePreset('ani_atun', 'Atún', 'Velocista plateado de altamar.', {
          archetype: 'base', bodyColor: '#0284c7', trimColor: '#cbd5e1', visorColor: '#e0f2fe',
          handStyle: 'normal', handColor: '#cbd5e1', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'oval', mouthStyle: 'serious', headItem: 'spikes', headItemColor: '#facc15'
        })
      ]
    },
    {
      id: 'insectos_otros',
      label: '🦋 Insectos y Otros',
      items: [
        makePreset('ani_mariposa', 'Mariposa', 'Alas de color y vuelo suave.', {
          archetype: 'base', bodyColor: '#ec4899', trimColor: '#facc15', visorColor: '#fce7f3',
          handStyle: 'normal', handColor: '#ec4899', footStyle: 'boots', footColor: '#9333ea',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'antenna', headItemColor: '#facc15'
        }),
        makePreset('ani_abeja', 'Abeja', 'Trabajadora dorada de la colmena.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#0f172a', visorColor: '#fef9c3',
          handStyle: 'normal', handColor: '#0f172a', footStyle: 'boots', footColor: '#0f172a',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'antenna', headItemColor: '#0f172a'
        }),
        makePreset('ani_hormiga', 'Hormiga', 'Pequeña en tamaño, gigante en equipo.', {
          archetype: 'base', bodyColor: '#ef4444', trimColor: '#0f172a', visorColor: '#fecaca',
          handStyle: 'claws', handColor: '#0f172a', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'dot', mouthStyle: 'serious', headItem: 'antenna', headItemColor: '#ef4444'
        }),
        makePreset('ani_arana', 'Araña', 'Tejedora estratégica de redes.', {
          archetype: 'base', bodyColor: '#0f172a', trimColor: '#ef4444', visorColor: '#cbd5e1',
          handStyle: 'claws', handColor: '#0f172a', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#ef4444', mouthStyle: 'roar', headItem: 'spikes', headItemColor: '#ef4444'
        }),
        makePreset('ani_pulpo', 'Pulpo', 'Mente brillante de los fondos marinos.', {
          archetype: 'base', bodyColor: '#9333ea', trimColor: '#ec4899', visorColor: '#f3e8ff',
          handStyle: 'normal', handColor: '#9333ea', footStyle: 'claws', footColor: '#ec4899',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'dome', headItemColor: '#9333ea'
        }),
        makePreset('ani_cangrejo', 'Cangrejo', 'Guerrero de pinzas rojas.', {
          archetype: 'base', bodyColor: '#ef4444', trimColor: '#f97316', visorColor: '#fecaca',
          handStyle: 'block', handColor: '#ef4444', footStyle: 'claws', footColor: '#f97316',
          eyeStyle: 'dot', mouthStyle: 'roar', headItem: 'antenna', headItemColor: '#ef4444'
        }),
        makePreset('ani_caracol', 'Caracol', 'Paso firme y casa a cuestas.', {
          archetype: 'base', bodyColor: '#facc15', trimColor: '#92400e', visorColor: '#fef9c3',
          handStyle: 'normal', handColor: '#facc15', footStyle: 'stomp', footColor: '#92400e',
          eyeStyle: 'kawaii', mouthStyle: 'smile', headItem: 'antenna', headItemColor: '#92400e'
        }),
        makePreset('ani_escorpion', 'Escorpión', 'Acorazado del desierto.', {
          archetype: 'base', bodyColor: '#0f172a', trimColor: '#facc15', visorColor: '#cbd5e1',
          handStyle: 'claws', handColor: '#facc15', footStyle: 'claws', footColor: '#0f172a',
          eyeStyle: 'fierce', eyeColor: '#facc15', mouthStyle: 'serious', headItem: 'horns', headItemColor: '#facc15'
        })
      ]
    }
  ];

  const AVATAR_PART_OPTIONS = {
    torsoStyle: [
      { id: 'classic', label: 'Liso clásico' },
      { id: 'stripe_v', label: 'Franja vertical' },
      { id: 'stripe_h', label: 'Franjas horiz.' },
      { id: 'chevron', label: 'Pecho en V' },
      { id: 'armor', label: 'Coraza' },
      { id: 'vest', label: 'Chaleco' },
      { id: 'cape_collar', label: 'Cuello capa' },
      { id: 'star', label: 'Estrella' },
      { id: 'heart', label: 'Corazón' },
      { id: 'bolt', label: 'Rayo' },
      { id: 'diamond', label: 'Rombo' },
      { id: 'dots', label: 'Lunares' }
    ],
    legsStyle: [
      { id: 'classic', label: 'Lisas' },
      { id: 'shorts', label: 'Short' },
      { id: 'belt', label: 'Cinturón' },
      { id: 'stripes', label: 'Deportivas' },
      { id: 'skirt', label: 'Falda / Túnica' },
      { id: 'armor', label: 'Grebas' },
      { id: 'overalls', label: 'Tirantes' },
      { id: 'spots', label: 'Lunares' },
      { id: 'check', label: 'Cuadros' }
    ],
    rostroStyle: [
      { id: 'circle_oval', label: 'Circular clásico' },
      { id: 'circle_happy', label: 'Circular feliz' },
      { id: 'circle_fierce', label: 'Circular valiente' },
      { id: 'circle_kawaii', label: 'Circular kawaii' },
      { id: 'circle_wink', label: 'Circular guiño' },
      { id: 'circle_surprised', label: 'Circular asombro' },
      { id: 'oval_classic', label: 'Ovalado clásico' },
      { id: 'oval_serious', label: 'Ovalado serio' },
      { id: 'visor_cyber', label: 'Visera cyber' },
      { id: 'visor_neon', label: 'Visera neón' },
      { id: 'mask_hero', label: 'Antifaz héroe' },
      { id: 'glasses', label: 'Con gafas' }
    ],
    handStyle: [
      { id: 'bean4', label: 'Base (4 dedos)' },
      { id: 'normal', label: 'Redondas' },
      { id: 'gloves', label: 'Guantes' },
      { id: 'mittens', label: 'Mitones' },
      { id: 'paws', label: 'Patitas' },
      { id: 'claws', label: 'Garras' },
      { id: 'block', label: 'Bloque' },
      { id: 'rings', label: 'Brazaletes' }
    ],
    footStyle: [
      { id: 'boots', label: 'Botas' },
      { id: 'sneakers', label: 'Zapatillas' },
      { id: 'stomp', label: 'Pesados' },
      { id: 'claws', label: 'Garras' },
      { id: 'hooves', label: 'Pezuñas' },
      { id: 'flippers', label: 'Aletas' },
      { id: 'springs', label: 'Resortes' },
      { id: 'wheels', label: 'Ruedas' }
    ],
    eyeStyle: [
      { id: 'oval', label: 'Redondos' },
      { id: 'fierce', label: 'Valientes' },
      { id: 'kawaii', label: 'Kawaii' },
      { id: 'cyber', label: 'Cyber' },
      { id: 'dot', label: 'Clásicos' }
    ],
    mouthStyle: [
      { id: 'none', label: 'Ninguna' },
      { id: 'smile', label: 'Sonrisa' },
      { id: 'serious', label: 'Seria' },
      { id: 'roar', label: 'Rugido' },
      { id: 'beak', label: 'Pico' },
      { id: 'mustache', label: 'Bigote' },
      { id: 'mask', label: 'Mascarilla' }
    ],
    eyeItem: [
      { id: 'none', label: 'Ninguno' },
      { id: 'glasses', label: 'Gafas' },
      { id: 'shades', label: 'Lentes Sol' },
      { id: 'domino', label: 'Antifaz' },
      { id: 'patch', label: 'Parche' },
      { id: 'visor_glow', label: 'Lente Cyber' }
    ],
    handItem: [
      { id: 'none', label: 'Ninguno' },
      { id: 'sword', label: 'Espada' },
      { id: 'pickaxe', label: 'Pico' },
      { id: 'wrench', label: 'Llave' },
      { id: 'wand', label: 'Varita' },
      { id: 'shield', label: 'Escudo' },
      { id: 'fireball', label: 'Fuego' },
      { id: 'iceball', label: 'Hielo' }
    ],
    headItem: [
      { id: 'none', label: 'Ninguno' },
      { id: 'cap', label: 'Gorra' },
      { id: 'wizard_hat', label: 'Sombrero' },
      { id: 'helmet', label: 'Casco' },
      { id: 'crown', label: 'Corona' },
      { id: 'headband', label: 'Cinta' },
      { id: 'horns', label: 'Cuernos' },
      { id: 'crest', label: 'Cresta' },
      { id: 'sail', label: 'Vela Dino' },
      { id: 'frill', label: 'Gola Dino' },
      { id: 'dome', label: 'Cúpula' },
      { id: 'ears', label: 'Orejas' },
      { id: 'spikes', label: 'Púas' },
      { id: 'antenna', label: 'Antena' }
    ],
    patternStyle: [
      { id: 'solid', label: 'Sólido' },
      { id: 'halves', label: 'Mitad' },
      { id: 'stripe_v', label: 'Franja |' },
      { id: 'stripe_h', label: 'Franja —' },
      { id: 'dots', label: 'Lunares' },
      { id: 'star', label: 'Estrella' },
      { id: 'heart', label: 'Corazón' },
      { id: 'bolt', label: 'Rayo' }
    ],
    faceShape: [
      { id: 'circle', label: 'Circular' },
      { id: 'oval', label: 'Ovalada' },
      { id: 'visor', label: 'Visera' }
    ],
    outlineWidth: [
      { id: 1.6, label: 'Fino' },
      { id: 2.6, label: 'Medio' },
      { id: 3.8, label: 'Grueso' }
    ]
  };

  function loadCustomAvatar() {
    try {
      const raw = localStorage.getItem(CUSTOM_AVATAR_KEY);
      if (raw) {
        return { ...DEFAULT_CUSTOM_AVATAR, ...JSON.parse(raw) };
      }
    } catch (_) {
      // Ignore storage errors
    }
    return { ...DEFAULT_CUSTOM_AVATAR };
  }

  let currentCustomAvatar = loadCustomAvatar();

  function saveCustomAvatar(cfg) {
    currentCustomAvatar = { ...DEFAULT_CUSTOM_AVATAR, ...cfg };
    try {
      localStorage.setItem(CUSTOM_AVATAR_KEY, JSON.stringify(currentCustomAvatar));
    } catch (_) {
      // Ignore storage errors
    }
    return getCustomAvatarSkin();
  }

  function resetCustomAvatar() {
    return saveCustomAvatar({ ...DEFAULT_CUSTOM_AVATAR });
  }

  function getCustomAvatarSkin() {
    return {
      id: 'custom',
      name: 'Tu Avatar',
      ...currentCustomAvatar,
      bellyColor: '#f1f5f9',
      accentColor: currentCustomAvatar.trimColor,
      bootColor: currentCustomAvatar.footColor
    };
  }

  function getSkinById(id) {
    if (id === 'custom') return getCustomAvatarSkin();
    return CHARACTER_SKINS.find((s) => s.id === id) || getCustomAvatarSkin();
  }

  // Unlock rules: free starter models + progressive unlocks via gold, gems, or completed missions
  const FREE_AVATAR_IDS = new Set([
    'base_white',
    'cls_fontanero',
    'cls_velocista',
    'dino_trex',
    'dino_tricera',
    'dino_galli',
    'tv_mago',
    'ani_perro',
    'ani_gato',
    'ani_carpincho',
    'ani_pinguino'
  ]);

  const ALL_AVATAR_PRESETS = [];
  let lockIdx = 0;
  AVATAR_PRESET_CATEGORIES.forEach((cat) => {
    cat.items.forEach((item) => {
      let unlock = null;
      if (!FREE_AVATAR_IDS.has(item.id)) {
        const mod = lockIdx % 4;
        if (mod === 0) {
          unlock = { gold: 45 + Math.floor(lockIdx / 4) * 15, gems: {}, missions: 0 };
        } else if (mod === 1) {
          const ops = ['+', '-', '×', '÷'];
          const op = ops[Math.floor(lockIdx / 4) % ops.length];
          unlock = { gold: 35, gems: { [op]: 2 + (lockIdx % 2) }, missions: 0 };
        } else if (mod === 2) {
          unlock = { gold: 0, gems: {}, missions: 1 + Math.min(5, Math.floor(lockIdx / 5)) };
        } else {
          unlock = { gold: 65, gems: { '+': 1, '-': 1 }, missions: 1 };
        }
        lockIdx++;
      }
      ALL_AVATAR_PRESETS.push({
        ...item,
        categoryLabel: cat.label,
        unlock
      });
    });
  });

  EX.CHARACTER_SKINS = CHARACTER_SKINS;
  EX.BOT_SKIN_POOL = BOT_SKIN_POOL;
  EX.RESET_STORAGE_KEYS = RESET_STORAGE_KEYS;
  EX.AVATAR_PALETTE = AVATAR_PALETTE;
  EX.AVATAR_PRESET_CATEGORIES = AVATAR_PRESET_CATEGORIES;
  EX.ALL_AVATAR_PRESETS = ALL_AVATAR_PRESETS;
  EX.AVATAR_PART_OPTIONS = AVATAR_PART_OPTIONS;
  EX.DEFAULT_CUSTOM_AVATAR = DEFAULT_CUSTOM_AVATAR;
  EX.loadCustomAvatar = loadCustomAvatar;
  EX.saveCustomAvatar = saveCustomAvatar;
  EX.resetCustomAvatar = resetCustomAvatar;
  EX.getCustomAvatarSkin = getCustomAvatarSkin;
  EX.getSkinById = getSkinById;
})(window);
