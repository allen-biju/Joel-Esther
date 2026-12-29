export interface OrnamentCrop {
  /** Original asset width in pixels */
  canvasWidth: number
  /** Original asset height in pixels */
  canvasHeight: number
  /** Tight non-transparent bounding box [minX, minY, maxX, maxY] */
  bbox: readonly [number, number, number, number]
}

export const INNER_ORNAMENTS = {
  coupleOutline: {
    src: '/assets/inner/elements/couple_outline.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [534, 1009, 1251, 1830] as const,
    },
  },
  botanicalDivider: {
    src: '/assets/inner/elements/element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [659, 823, 1333, 1626] as const,
    },
  },
  goldenLeaves: {
    src: '/assets/inner/elements/golden_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [589, 866, 1180, 1298] as const,
    },
  },
  portraitFrame: {
    src: '/assets/inner/elements/frame_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [551, 458, 1634, 1970] as const,
    },
  },
  datePlaque: {
    src: '/assets/inner/elements/show_card_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [550, 1252, 1638, 1669] as const,
    },
  },
  sideFlowerLeft: {
    src: '/assets/inner/elements/side_flower_element_left.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [667, 481, 1518, 2121] as const,
    },
  },
  sideFlowerRight: {
    src: '/assets/inner/elements/side_flower_element_right.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [836, 220, 1687, 1860] as const,
    },
  },
  flowerClusterWide: {
    src: '/assets/inner/elements/flower_element_1.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [317, 1130, 1586, 1913] as const,
    },
  },
  flowerMedallion: {
    src: '/assets/inner/elements/flower_element_3.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [724, 1080, 1463, 1835] as const,
    },
  },
  middleFlowerGarland: {
    src: '/assets/inner/elements/middle_flower_element.png',
    crop: {
      canvasWidth: 5000,
      canvasHeight: 2813,
      bbox: [495, 948, 4311, 2250] as const,
    },
  },
  topRightSideFlower: {
    src: '/assets/inner/elements/top_right_side_flower_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [126, 587, 2053, 2426] as const,
    },
  },
  bottomLeftSideFlower: {
    src: '/assets/inner/elements/bottom_left_side_flower_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [167, 4, 2024, 1922] as const,
    },
  },
  topSingleRightFlower: {
    src: '/assets/inner/elements/top_single_right_flower_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [507, 752, 1531, 1970] as const,
    },
  },
  bottomSingleLeftFlower: {
    src: '/assets/inner/elements/bottom_single_left_flower_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [493, 995, 1609, 2138] as const,
    },
  },
}
