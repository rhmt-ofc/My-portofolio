// Change image paths, crops and captions here / in shared/profile.json.
// The public AI knowledge reads the same profile, so names stay consistent.
import profile from '../../shared/profile.json';

export const ANIME = profile.anime;
export const VIDEO = profile.video;

export interface ShowcaseCard {
  id: string;
  name: string;
  origin: string;
  label: string;
  note: string;
  image: string;
  width: number;
  height: number;
  tag: string;
  fit?: 'cover' | 'contain';
  objectPosition?: string;
}

export const ARCHIVE_SHOWCASE: ShowcaseCard[] = [
  {
    id: 'elaina',
    name: ANIME[0]?.name ?? 'Elaina',
    origin: ANIME[0]?.origin ?? 'Majo no Tabitabi',
    label: ANIME[0]?.label ?? 'The wandering witch',
    note: ANIME[0]?.note ?? 'Penyihir pengelana yang penasaran pada dunia. Mandiri, percaya diri, dan punya caranya sendiri melihat sebuah perjalanan.',
    image: '/images/anime-v22/elaina.webp',
    width: 720,
    height: 1200,
    tag: 'THE FAVORITE',
    fit: 'cover',
    objectPosition: '50% 20%',
  },
  {
    id: 'arisu',
    name: ANIME[1]?.name ?? 'Arisu Sakayanagi',
    origin: ANIME[1]?.origin ?? 'Classroom of the Elite',
    label: ANIME[1]?.label ?? 'Quiet intelligence',
    note: ANIME[1]?.note ?? 'Tenang, analitis, dan gemar permainan strategi. Selalu ada perhitungan di balik langkah kecilnya.',
    image: '/images/anime-v22/arisu.webp',
    width: 720,
    height: 1280,
    tag: 'QUIET INTELLIGENCE',
    fit: 'cover',
    objectPosition: '50% 18%',
  },
  {
    id: 'hiyori',
    name: ANIME[2]?.name ?? 'Hiyori Shiina',
    origin: ANIME[2]?.origin ?? 'Classroom of the Elite',
    label: ANIME[2]?.label ?? 'A quieter chapter',
    note: ANIME[2]?.note ?? 'Pembaca buku yang lembut dan observan. Menikmati percakapan tenang, dengan perhatian pada hal-hal kecil.',
    image: '/images/anime-v22/hiyori.webp',
    width: 720,
    height: 1175,
    tag: 'A QUIETER CHAPTER',
    fit: 'cover',
    objectPosition: '50% 20%',
  },
  {
    id: 'duo',
    name: 'Kings & Queen',
    origin: 'Classroom of the Elite',
    label: 'Ayanokouji × Arisu',
    note: 'Dua cara berpikir, satu permainan yang belum selesai. Ketenangan dan perhitungan yang berjalan di jalur paralel.',
    image: '/images/anime-v22/duo.webp',
    width: 736,
    height: 981,
    tag: 'DUO ARCHIVE',
    fit: 'cover',
    objectPosition: '50% 24%',
  },
  {
    id: 'hiyori-library',
    name: 'Hiyori — Library',
    origin: 'Classroom of the Elite',
    label: 'Silent reading room',
    note: 'Suasana tenang perpustakaan sekolah — tempat di mana cerita panjang dan percakapan kecil terasa paling jujur.',
    image: '/images/anime-v22/hiyori-library.webp',
    width: 1152,
    height: 1728,
    tag: 'SCENE STUDY',
    fit: 'cover',
    objectPosition: '50% 22%',
  },
  {
    id: 'elaina-archive',
    name: 'Elaina — Plate',
    origin: 'Majo no Tabitabi',
    label: 'Character study',
    note: 'Potret penuh penyihir abu-abu dalam perjalanan panjangnya — simbol rasa ingin tahu yang tidak pernah berhenti.',
    image: '/images/elaina.webp',
    width: 768,
    height: 1280,
    tag: 'CHARACTER PLATE',
    fit: 'cover',
    objectPosition: '50% 15%',
  },
];
