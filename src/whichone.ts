import { mount } from 'svelte'
import WhichOne from './WhichOne.svelte'
import './app.css'
import './games.css'

mount(WhichOne, { target: document.getElementById('app')! })
