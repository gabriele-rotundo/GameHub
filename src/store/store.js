import { configureStore } from '@reduxjs/toolkit'
import games from '../features/games/gamesSlice'
import explore from '../features/games/exploreSlice'
import details from '../features/games/detailsSlice'
import auth from '../features/auth/authSlice'

export default configureStore({ reducer: { games, explore, details, auth } })
