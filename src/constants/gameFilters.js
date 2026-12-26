export const GENRES = [
  { value: 'action', label: 'Action' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'role-playing-games-rpg', label: 'RPG' },
  { value: 'strategy', label: 'Strategy' },
  { value: 'shooter', label: 'Shooter' },
  { value: 'puzzle', label: 'Puzzle' },
  { value: 'racing', label: 'Racing' },
  { value: 'sports', label: 'Sports' },
  { value: 'fighting', label: 'Fighting' },
  { value: 'simulation', label: 'Simulation' },
  { value: 'platformer', label: 'Platformer' },
  { value: 'indie', label: 'Indie' },
  { value: 'casual', label: 'Casual' },
  { value: 'arcade', label: 'Arcade' },
  { value: 'massively-multiplayer', label: 'MMO' },
]

export const PLATFORMS = [
  { value: '4', label: 'PC' },
  { value: '187', label: 'PlayStation 5' },
  { value: '18', label: 'PlayStation 4' },
  { value: '16', label: 'PlayStation 3' },
  { value: '186', label: 'Xbox Series X/S' },
  { value: '1', label: 'Xbox One' },
  { value: '14', label: 'Xbox 360' },
  { value: '7', label: 'Nintendo Switch' },
  { value: '3', label: 'iOS' },
  { value: '21', label: 'Android' },
  { value: '5', label: 'macOS' },
  { value: '6', label: 'Linux' },
]

export const RATINGS = [
  { value: '90,100', label: '90+ Excellent' },
  { value: '80,100', label: '80+ Very Good' },
  { value: '70,100', label: '70+ Good' },
  { value: '60,100', label: '60+ Average' },
  { value: '0,59', label: 'Below 60' },
]

export const SORT_OPTIONS = [
  { value: '-added', label: 'Most Popular' },
  { value: '-rating', label: 'Highest User Rating' },
  { value: '-metacritic', label: 'Highest Metacritic' },
  { value: '-released', label: 'Newest First' },
  { value: 'released', label: 'Oldest First' },
  { value: 'name', label: 'Name A-Z' },
  { value: '-name', label: 'Name Z-A' },
]

const currentYear = new Date().getFullYear()

export const YEARS = Array.from({ length: currentYear - 1970 + 1 }, (_, index) => ({
  value: String(currentYear - index),
  label: String(currentYear - index),
}))

export const PAGE_SIZE = 24
