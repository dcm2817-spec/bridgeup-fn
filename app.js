// app.js
// -----------------------------------------------------------------------
// Shared, page-aware JavaScript for BridgeUp.
// Loaded as a module on every page (<script type="module" src="app.js">).
// Each init function checks for the DOM elements it needs and simply does
// nothing if they're not on the current page — so one file safely serves
// all three pages without page-detection flags.

import { supabase } from './supabaseClient.js'

document.addEventListener('DOMContentLoaded', () => {
  initMentorList()
  initMentorProfile()
})

// ---------- Mentor list page (mentors.html) ----------

async function initMentorList() {
  const grid = document.getElementById('mentor-grid')
  const status = document.getElementById('mentor-status')
  if (!grid || !status) return // not on this page

  const { data: mentors, error } = await supabase
    .from('mentors')
    .select('*')

  if (error) {
    status.textContent = "Couldn't load mentors right now. Please try again shortly."
    status.classList.add('is-error')
    return
  }

  if (!mentors || mentors.length === 0) {
    status.textContent = 'No mentors are listed yet — check back soon.'
    return
  }

  grid.innerHTML = mentors.map(renderMentorCard).join('')
  status.hidden = true
  grid.hidden = false
}

function renderMentorCard(mentor) {
  const name = escapeHtml(mentor.name || 'Unnamed mentor')
  const school = escapeHtml(mentor.school || '')
  const role = escapeHtml(mentor.role || '')
  const bio = escapeHtml(mentor.bio || '')
  const initials = getInitials(mentor.name)

  return `
    <article class="mentor-card">
      <div class="mentor-avatar">${initials}</div>
      <h2 class="mentor-name">${name}</h2>
      <p class="mentor-meta">${role}${role && school ? ' • ' : ''}${school}</p>
      <p class="mentor-bio">${bio}</p>
      <a href="profile.html?id=${encodeURIComponent(mentor.id)}" class="btn btn-outline btn-block">View Profile</a>
    </article>
  `
}

// ---------- Mentor profile page (profile.html) ----------

async function initMentorProfile() {
  const wrapper = document.getElementById('mentor-profile')
  const status = document.getElementById('profile-status')
  if (!wrapper || !status) return // not on this page

  const id = getMentorIdFromURL()
  if (!id) {
    status.textContent = 'No mentor was specified.'
    status.classList.add('is-error')
    return
  }

  const { data: mentor, error } = await supabase
    .from('mentors')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !mentor) {
    status.textContent = "Couldn't find that mentor."
    status.classList.add('is-error')
    return
  }

  document.getElementById('profile-avatar').textContent = getInitials(mentor.name)
  document.getElementById('profile-name').textContent = mentor.name || 'Unnamed mentor'
  document.getElementById('profile-meta').textContent =
    [mentor.role, mentor.school].filter(Boolean).join(' • ')
  document.getElementById('profile-bio').textContent = mentor.bio || ''

  status.hidden = true
  wrapper.hidden = false

  initPanelToggles()
  initStubForm('book-form', 'book-confirmation', 'Request noted — booking will go live once Supabase is connected.')
  initStubForm('message-form', 'message-confirmation', 'Message drafted — sending will go live once Supabase is connected.')
}

function getMentorIdFromURL() {
  return new URLSearchParams(window.location.search).get('id')
}

// Shows/hides the booking and messaging panels under "Book Session" / "Send Message".
function initPanelToggles() {
  const pairs = [
    ['book-btn', 'book-panel'],
    ['message-btn', 'message-panel'],
  ]

  pairs.forEach(([buttonId, panelId]) => {
    const button = document.getElementById(buttonId)
    const panel = document.getElementById(panelId)
    if (!button || !panel) return

    button.addEventListener('click', () => {
      panel.hidden = !panel.hidden
      button.setAttribute('aria-expanded', String(!panel.hidden))
    })
  })
}

// UI-only submit handler — no backend call yet, per spec. Marks clearly
// where the real Supabase insert will go once booking/messaging tables exist.
function initStubForm(formId, confirmationId, message) {
  const form = document.getElementById(formId)
  const confirmation = document.getElementById(confirmationId)
  if (!form || !confirmation) return

  form.addEventListener('submit', (event) => {
    event.preventDefault()

    // TODO: replace with e.g.
    // await supabase.from('bookings').insert({ ...fields, mentor_id })
    // or   await supabase.from('messages').insert({ ...fields, mentor_id })

    confirmation.textContent = message
    confirmation.hidden = false
    form.reset()
  })
}

// ---------- Helpers ----------

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function escapeHtml(value) {
  const div = document.createElement('div')
  div.textContent = value
  return div.innerHTML
}
