import { mount } from 'svelte'
import Hilo from './Hilo.svelte'
import './app.css'

mount(Hilo, { target: document.getElementById('app')! })
