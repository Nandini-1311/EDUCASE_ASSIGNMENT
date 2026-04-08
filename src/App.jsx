import { useEffect, useRef, useState } from 'react'
import './App.css'

const screens = [
  { id: 'welcome' },
  { id: 'signin' },
  { id: 'signup' },
  { id: 'profile' },
]

const STORAGE_KEY = 'popx-user'
const SESSION_KEY = 'popx-session'

const emptyUser = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  company: '',
  isAgency: 'yes',
  photo: '',
}

const emptyLogin = {
  email: '',
  password: '',
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'PX'
}

function readStorage(key, fallback) {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function Field({
  label,
  name,
  placeholder,
  type = 'text',
  value,
  onChange,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    </label>
  )
}

function WelcomeScreen({ hasAccount, onCreate, onLogin }) {
  return (
    <section className="screen screen-welcome">
      <div className="screen-copy screen-copy-bottom">
        <h1>Welcome to PopX</h1>
        <p>
          Create your account, sign back in anytime, and keep your profile saved
          in this browser.
        </p>
      </div>

      <div className="screen-actions">
        <button className="btn btn-primary" onClick={onCreate}>
          Create Account
        </button>
        <button className="btn btn-secondary" onClick={onLogin}>
          {hasAccount ? 'Already Registered? Login' : 'Login Demo'}
        </button>
      </div>
    </section>
  )
}

function SignInScreen({
  loginForm,
  loginError,
  onChange,
  onSubmit,
  onGoToSignup,
}) {
  return (
    <section className="screen">
      <div className="screen-copy">
        <h1>
          Signin to your
          <br />
          PopX account
        </h1>
        <p>Use the same email and password you entered while creating your account.</p>
      </div>

      <form className="stack-form" onSubmit={onSubmit}>
        <Field
          label="Email Address"
          name="email"
          placeholder="Enter email address"
          type="email"
          value={loginForm.email}
          onChange={onChange}
        />
        <Field
          label="Password"
          name="password"
          placeholder="Enter password"
          type="password"
          value={loginForm.password}
          onChange={onChange}
        />
        {loginError ? <p className="form-message form-error">{loginError}</p> : null}
        <button
          className={`btn ${loginForm.email && loginForm.password ? 'btn-primary' : 'btn-muted'}`}
          type="submit"
        >
          Login
        </button>
      </form>

      <button className="text-link" onClick={onGoToSignup} type="button">
        Need an account? Create one
      </button>
    </section>
  )
}

function SignUpScreen({
  signupForm,
  signupError,
  signupSuccess,
  onFieldChange,
  onAgencyChange,
  onSubmit,
}) {
  return (
    <section className="screen screen-signup">
      <div className="screen-copy">
        <h1>
          Create your
          <br />
          PopX account
        </h1>
      </div>

      <form className="stack-form signup-form" onSubmit={onSubmit}>
        <Field
          label="Full Name*"
          name="fullName"
          placeholder="Marry Doe"
          value={signupForm.fullName}
          onChange={onFieldChange}
        />
        <Field
          label="Phone number*"
          name="phone"
          placeholder="9876543210"
          value={signupForm.phone}
          onChange={onFieldChange}
        />
        <Field
          label="Email address*"
          name="email"
          placeholder="marrydoe@gmail.com"
          type="email"
          value={signupForm.email}
          onChange={onFieldChange}
        />
        <Field
          label="Password*"
          name="password"
          placeholder="Enter a secure password"
          type="password"
          value={signupForm.password}
          onChange={onFieldChange}
        />
        <Field
          label="Company name"
          name="company"
          placeholder="PopX Labs"
          value={signupForm.company}
          onChange={onFieldChange}
        />

        <fieldset className="agency-fieldset">
          <legend>Are you an Agency?*</legend>
          <label className="radio-option">
            <input
              checked={signupForm.isAgency === 'yes'}
              name="agency"
              type="radio"
              value="yes"
              onChange={onAgencyChange}
            />
            <span>Yes</span>
          </label>
          <label className="radio-option">
            <input
              checked={signupForm.isAgency === 'no'}
              name="agency"
              type="radio"
              value="no"
              onChange={onAgencyChange}
            />
            <span>No</span>
          </label>
        </fieldset>

        {signupError ? <p className="form-message form-error">{signupError}</p> : null}
        {signupSuccess ? <p className="form-message form-success">{signupSuccess}</p> : null}

        <button className="btn btn-primary signup-submit" type="submit">
          Create Account
        </button>
      </form>
    </section>
  )
}

function ProfileScreen({
  user,
  profileDraft,
  profileMessage,
  onLogout,
  onImageSelect,
  onProfileChange,
  onProfileSave,
}) {
  const fileInputRef = useRef(null)
  const displayName = user.fullName || 'PopX User'

  return (
    <section className="screen screen-profile">
      <header className="profile-header">
        <h1>Account Settings</h1>
      </header>

      <div className="profile-content">
        <div className="welcome-banner">
          <p className="eyebrow">Welcome back</p>
          <h2>{displayName}</h2>
          <p>Your PopX details are loaded from this browser.</p>
        </div>

        <div className="profile-card">
          <div className="profile-row">
            <div className="avatar-wrap">
              {user.photo ? (
                <img className="avatar-image" src={user.photo} alt={displayName} />
              ) : (
                <div className="avatar">{getInitials(displayName)}</div>
              )}
              <button
                className="avatar-badge"
                type="button"
                aria-label="Change profile photo"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 8.5A2.5 2.5 0 0 1 9.5 6h5A2.5 2.5 0 0 1 17 8.5V9h1a2 2 0 0 1 2 2v6.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V11a2 2 0 0 1 2-2h1v-.5Zm5 8.25a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z" />
                </svg>
              </button>
              <input
                ref={fileInputRef}
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={onImageSelect}
              />
            </div>

            <div className="profile-meta">
              <h2>{displayName}</h2>
              <p>{user.email || 'No email added'}</p>
            </div>
          </div>

          <div className="details-grid">
            <label className="detail-card detail-edit">
              <span>Phone Number</span>
              <input
                name="phone"
                type="text"
                value={profileDraft.phone}
                onChange={onProfileChange}
                placeholder="Enter phone number"
              />
            </label>
            <label className="detail-card detail-edit">
              <span>Email Address</span>
              <input
                name="email"
                type="email"
                value={profileDraft.email}
                onChange={onProfileChange}
                placeholder="Enter email address"
              />
            </label>
          </div>

          <p className="profile-bio">
            Welcome, {displayName}. Your account has been created successfully and
            all of the details you entered during signup are shown here.
          </p>

          {profileMessage ? <p className="form-message form-success">{profileMessage}</p> : null}

          <div className="profile-actions">
            <button className="btn btn-primary" type="button" onClick={onProfileSave}>
              Save Changes
            </button>
            <button className="btn btn-secondary btn-outline" type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function ScreenContent(props) {
  const { activeScreen } = props

  switch (activeScreen) {
    case 0:
      return <WelcomeScreen {...props} />
    case 1:
      return <SignInScreen {...props} />
    case 2:
      return <SignUpScreen {...props} />
    default:
      return <ProfileScreen {...props} />
  }
}

function App() {
  const [activeScreen, setActiveScreen] = useState(0)
  const [signupForm, setSignupForm] = useState(() => readStorage(STORAGE_KEY, emptyUser))
  const [savedUser, setSavedUser] = useState(() => readStorage(STORAGE_KEY, null))
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(readStorage(SESSION_KEY, false)))
  const [loginForm, setLoginForm] = useState(emptyLogin)
  const [signupError, setSignupError] = useState('')
  const [signupSuccess, setSignupSuccess] = useState('')
  const [loginError, setLoginError] = useState('')
  const [profileDraft, setProfileDraft] = useState(() => {
    const user = readStorage(STORAGE_KEY, emptyUser)
    return { phone: user?.phone || '', email: user?.email || '' }
  })
  const [profileMessage, setProfileMessage] = useState('')

  useEffect(() => {
    if (savedUser) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedUser))
    }
  }, [savedUser])

  useEffect(() => {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(isLoggedIn))
  }, [isLoggedIn])

  useEffect(() => {
    if (savedUser && isLoggedIn) {
      setActiveScreen(3)
    }
  }, [savedUser, isLoggedIn])

  useEffect(() => {
    if (savedUser) {
      setProfileDraft({
        phone: savedUser.phone || '',
        email: savedUser.email || '',
      })
    }
  }, [savedUser])

  const isFirst = activeScreen === 0
  const isLast = activeScreen === screens.length - 1

  function handleSignupFieldChange(event) {
    const { name, value } = event.target
    setSignupForm((current) => ({ ...current, [name]: value }))
    setSignupError('')
    setSignupSuccess('')
  }

  function handleAgencyChange(event) {
    setSignupForm((current) => ({ ...current, isAgency: event.target.value }))
    setSignupError('')
    setSignupSuccess('')
  }

  function handleLoginChange(event) {
    const { name, value } = event.target
    setLoginForm((current) => ({ ...current, [name]: value }))
    setLoginError('')
  }

  function handleProfileChange(event) {
    const { name, value } = event.target
    setProfileDraft((current) => ({ ...current, [name]: value }))
    setProfileMessage('')
  }

  function handleSignupSubmit(event) {
    event.preventDefault()

    const requiredFields = ['fullName', 'phone', 'email', 'password']
    const hasMissingField = requiredFields.some((field) => !signupForm[field].trim())

    if (hasMissingField) {
      setSignupError('Please fill in all required fields before creating your account.')
      setSignupSuccess('')
      return
    }

    const normalizedUser = {
      ...signupForm,
      email: signupForm.email.trim().toLowerCase(),
      fullName: signupForm.fullName.trim(),
      phone: signupForm.phone.trim(),
      company: signupForm.company.trim(),
    }

    setSavedUser(normalizedUser)
    setSignupForm(normalizedUser)
    setIsLoggedIn(true)
    setSignupError('')
    setSignupSuccess('Account created and saved in local storage.')
    setProfileDraft({
      phone: normalizedUser.phone,
      email: normalizedUser.email,
    })
    setLoginForm({ email: normalizedUser.email, password: normalizedUser.password })
    setActiveScreen(3)
  }

  function handleLoginSubmit(event) {
    event.preventDefault()

    if (!savedUser) {
      setLoginError('No saved account found. Please create your PopX account first.')
      return
    }

    const email = loginForm.email.trim().toLowerCase()
    const password = loginForm.password

    if (email === savedUser.email && password === savedUser.password) {
      setIsLoggedIn(true)
      setLoginError('')
      setActiveScreen(3)
      return
    }

    setLoginError('Email or password did not match the saved account details.')
  }

  function handleLogout() {
    setIsLoggedIn(false)
    setLoginForm(emptyLogin)
    setActiveScreen(0)
  }

  function handleImageSelect(event) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const photo = typeof reader.result === 'string' ? reader.result : ''
      setSavedUser((current) => (current ? { ...current, photo } : current))
      setSignupForm((current) => ({ ...current, photo }))
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  function handleProfileSave() {
    if (!savedUser) {
      return
    }

    const trimmedPhone = profileDraft.phone.trim()
    const trimmedEmail = profileDraft.email.trim().toLowerCase()

    if (!trimmedPhone || !trimmedEmail) {
      setProfileMessage('Phone number and email address are required.')
      return
    }

    const updatedUser = {
      ...savedUser,
      phone: trimmedPhone,
      email: trimmedEmail,
    }

    setSavedUser(updatedUser)
    setSignupForm((current) => ({
      ...current,
      phone: trimmedPhone,
      email: trimmedEmail,
    }))
    setLoginForm((current) => ({
      ...current,
      email: trimmedEmail,
    }))
    setProfileMessage('Profile details updated successfully.')
  }

  const pagerDisabled = activeScreen === 3 && isLoggedIn

  return (
    <main className="app-shell">
      <div className="device-frame">
        <div className="phone-screen">
          <ScreenContent
            activeScreen={activeScreen}
            hasAccount={Boolean(savedUser)}
            loginError={loginError}
            loginForm={loginForm}
            onChange={handleLoginChange}
            onCreate={() => setActiveScreen(2)}
            onFieldChange={handleSignupFieldChange}
            onAgencyChange={handleAgencyChange}
            onGoToSignup={() => setActiveScreen(2)}
            onImageSelect={handleImageSelect}
            onLogin={() => setActiveScreen(1)}
            onLogout={handleLogout}
            onProfileChange={handleProfileChange}
            onProfileSave={handleProfileSave}
            onSubmit={activeScreen === 1 ? handleLoginSubmit : handleSignupSubmit}
            profileDraft={profileDraft}
            profileMessage={profileMessage}
            savedUser={savedUser}
            signupError={signupError}
            signupForm={signupForm}
            signupSuccess={signupSuccess}
            user={savedUser || signupForm}
          />
        </div>
      </div>

      <nav className="pager" aria-label="Screen navigation">
        <button
          className="pager-home"
          aria-label="Go to first screen"
          onClick={() => setActiveScreen(0)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4.5 3 11h2v8.5h5.5v-5h3v5H19V11h2L12 4.5Z" />
          </svg>
        </button>

        <button
          className="pager-arrow"
          aria-label="Previous screen"
          disabled={isFirst || pagerDisabled}
          onClick={() => setActiveScreen((current) => Math.max(current - 1, 0))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14.7 6.3-1.4-1.4L6.2 12l7.1 7.1 1.4-1.4-5.7-5.7 5.7-5.7Z" />
          </svg>
        </button>

        <span className="pager-count">
          {activeScreen + 1} of {screens.length}
        </span>

        <button
          className="pager-arrow"
          aria-label="Next screen"
          disabled={isLast || pagerDisabled}
          onClick={() =>
            setActiveScreen((current) => Math.min(current + 1, screens.length - 1))
          }
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9.3 17.7 1.4 1.4 7.1-7.1-7.1-7.1-1.4 1.4 5.7 5.7-5.7 5.7Z" />
          </svg>
        </button>
      </nav>
    </main>
  )
}

export default App
