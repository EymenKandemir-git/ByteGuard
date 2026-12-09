// Everything that gives or costs gems, in one place. Used by the website (the
// shop and the quests) and by the server, which checks every save: gems may
// only go up by what quests and unit chests can pay, and new shop items must
// have been paid for. (Without that check a learner could edit their gems.)

// Gems for each daily and weekly quest.
export const QUEST_REWARDS = {
  earnXp: 10,
  finishLab: 20,
  perfectLesson: 30,
  weekXp: 50,
  weekLessons: 40,
  weekLabs: 40,
  weekPuzzles: 30,
}
export const DAILY_QUESTS = ['earnXp', 'finishLab', 'perfectLesson']
export const WEEKLY_QUESTS = ['weekXp', 'weekLessons', 'weekLabs', 'weekPuzzles']

// Byte's wardrobe in the Gem Shop.
export const COLOR_ITEMS = [
  { id: 'teal', price: 0 },
  { id: 'violet', price: 40 },
  { id: 'amber', price: 40 },
  { id: 'rose', price: 40 },
  { id: 'sky', price: 40 },
]
export const ACCESSORY_ITEMS = [
  { id: 'none', price: 0 },
  { id: 'glasses', price: 30 },
  { id: 'cap', price: 60 },
  { id: 'headphones', price: 80 },
  { id: 'crown', price: 150 },
]
export const COSMETIC_PRICES = Object.fromEntries([...COLOR_ITEMS, ...ACCESSORY_ITEMS].map((item) => [item.id, item.price]))
