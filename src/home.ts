import { mount } from 'svelte'
import Home from './Home.svelte'
import './app.css'

mount(Home, { target: document.getElementById('app')! })
