import { mount } from 'svelte'
import LineupGame from './LineupGame.svelte'
import './app.css'
import './games.css'

mount(LineupGame, { target: document.getElementById('app')! })
