import { mount } from 'svelte'
import OverUnder from './OverUnder.svelte'
import './app.css'
import './games.css'

mount(OverUnder, { target: document.getElementById('app')! })
