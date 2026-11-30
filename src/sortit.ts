import { mount } from 'svelte'
import SortIt from './SortIt.svelte'
import './app.css'
import './games.css'

mount(SortIt, { target: document.getElementById('app')! })
