/* Ekspor publik shared-assets-siluet — satu-satunya sumber visual episode.
   Episode wajib import dari sini; dilarang rig/komponen baru di episode. */
export {THEME} from './theme';
export {Figure, Seated, Head, Limb, Hand, Foot, ik, handAngle, lerp, clamp01, easeIO, INK, RIM} from './rig/rig';
export type {Pt, Kind, ArmMode, HeadStyle, Outfit} from './rig/rig';
export {PoseFigure, DudukBersila, Berbaring, CharacterShadow, POSES, POSE_HAND_LOCAL, poseHandWorld} from './rig/poses';
export type {Pose, PoseProps} from './rig/poses';
export {Character, VARIANT_KIND, VARIANT_HEIGHT} from './characters/index';
export type {CharacterVariant} from './characters/index';
export {Sky, Fog, Fireflies, Ground, GROUND, PPM, KelirGlow, AmberRays, Vignette, ForegroundLeaves} from './fx/index';
export {House, Tree, Fence, Gate, Warung, Well, Bucket, Basket, Lantern, OilLamp,
  Motor, MOTOR_PTS, Helmet, Phone, Money, StreetLamp} from './props/index';
export {WayangPuppet, KelirScreen, BlencongLamp, WayangBox, PendapaPillar, FloorMat,
  DoorFrame, WindowFrame, FramedPhoto, Sesaji, WallClock, Bed, TableChair, Letter, Bag,
  Curtain, InteriorLamp, AlleyHouse, AlleyWall, AnalogCamera, CameraFlash, FilmRoll,
  PhotoPrint, Safelight, PhotoLine, WaterBasin, RitualCandle, PigSilhouette, MudTracks,
  Torch, ClothBundle, Tombstone, GraveMound, FrangipaniTree, BigTree, FlowerBasket,
  CemeteryFence, GroundFog, ShadowFigure} from './props/remake';
export {Background, BgRumahJalanMalam, BgKampungWarung, BgSumurKebun,
  BgPendapaKelir, BgInteriorKamar, BgGangKampung, BgKuburanKamboja, BgKebunPohon,
  BACKGROUND_IDS} from './backgrounds/index';
export type {BackgroundId, BgOptions} from './backgrounds/index';
export {CameraRig, cameraTransform} from './camera/index';
export type {CameraMode} from './camera/index';
export {TitleBar, TitleCard, Subtitle} from './ui/index';
export {validateEpisode, episodeDurationSec, PROP_IDS} from './episode/schema';
export type {EpisodeJson, EpisodeScene, EpisodeCharacter, EpisodeProp, EpisodeSubtitle,
  EpisodeThreat, CharacterAction, PropId} from './episode/schema';
export {EpisodeFromJson, poseOf, charHeight} from './episode/EpisodeFromJson';
