import { renderComponent } from "../../testUtils"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { I18nextProvider } from "react-i18next"
import i18n from "../../../i18n"
import { ForumAccessDialog } from "../../../components/forum/ForumAccessDialog"
import { translateForumError } from "../../../components/forum/forumErrorTranslator"
import {
  getWarningMessage,
  validateForumCode,
  validateForumEmail
} from "../../../components/forum/forumFlowHelpers"
import { isForumDevEnabled } from "../../../components/users/login/SessionButton"
import { LocalStorage } from "../../../localStorage"
import { ApiError, ForumStatus, PilasBloquesApi, User } from "../../../pbApi"
import forumEs from "../../../../locales/es-ar/forum.json"

const buildMockUser = (overrides: Partial<User> = {}): User => ({
  id: "u1",
  token: "jwt_token",
  nickName: "Tom",
  avatarURL: "",
  answeredQuestionIds: [],
  ...overrides
})

const buildForumStatus = (overrides: Partial<ForumStatus> = {}): ForumStatus => ({
  hasEmail: false,
  email: null,
  isVerified: false,
  hasMultipleAccounts: false,
  isCurrentAccountPrimary: false,
  primaryAccountUsername: null,
  canAccessForum: false,
  ...overrides
})

const setupEmailUser = (statusOverrides: Partial<ForumStatus> = {}) => {
  LocalStorage.saveUser(buildMockUser())
  const statusSpy = jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(
    buildForumStatus({
      hasEmail: true,
      email: "tom@program.ar",
      isVerified: false,
      hasMultipleAccounts: false,
      isCurrentAccountPrimary: true,
      primaryAccountUsername: null,
      canAccessForum: false,
      ...statusOverrides
    })
  )
  const sendSpy = jest.spyOn(PilasBloquesApi, "sendForumCode").mockResolvedValueOnce({
    ok: true,
    email: statusOverrides.email ?? "tom@program.ar",
    codeLength: 6
  })
  return { statusSpy, sendSpy }
}

const enterCodeAndSubmit = async (codeValue: string) => {
  fireEvent.click(await screen.findByTestId("sendCodeButton"))

  const codeInputContainer = await screen.findByTestId("forumCodeInput")
  fireEvent.change(within(codeInputContainer).getByRole("textbox"), {
    target: { value: codeValue }
  })

  fireEvent.click(screen.getByTestId("verifyCodeButton"))
}

describe("ForumAccessDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.restoreAllMocks()
    LocalStorage.saveUser(null)
  })

  afterEach(async () => {
    if (i18n.language !== "es-ar") {
      await act(async () => {
        await i18n.changeLanguage("es-ar")
      })
    }
  })

  test("Renders login prompt when user is not logged in", async () => {
    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const loginButton = await screen.findByText(forumEs.loginToContinue)
    expect(loginButton).toBeInTheDocument()
  })

  test("Renders email input step when user has no email", async () => {
    LocalStorage.saveUser(buildMockUser())

    jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(buildForumStatus())

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const emailInput = await screen.findByTestId("forumEmailInput")
    const emailTextbox = within(emailInput).getByRole("textbox")
    const sendButton = await screen.findByTestId("sendCodeButton")

    expect(await screen.findByText(forumEs.needEmailTitle)).toBeInTheDocument()
    expect(emailInput).toBeInTheDocument()
    expect(emailTextbox).toHaveValue("")
    expect(emailTextbox).toBeEnabled()
    expect(sendButton).toBeInTheDocument()
  })

  test("Pre-fills read-only email and shows multiple accounts warning without auto-sending code, then transitions to code step on submit", async () => {
    const { statusSpy, sendSpy } = setupEmailUser({
      email: "docente@program.ar",
      hasMultipleAccounts: true,
      isCurrentAccountPrimary: false
    })

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const emailInput = await screen.findByTestId("forumEmailInput")
    const emailTextbox = within(emailInput).getByRole("textbox")
    expect(sendSpy).not.toHaveBeenCalled()
    expect(emailTextbox).toHaveValue("docente@program.ar")
    expect(emailTextbox).toBeDisabled()
    expect(await screen.findByText(forumEs.confirmEmailTitle)).toBeInTheDocument()

    const expectedWarning = forumEs.multipleAccountsWarning.replace("{{username}}", "Tom")
    const warningText = await screen.findByText(expectedWarning)
    expect(warningText).toBeInTheDocument()

    fireEvent.click(screen.getByTestId("sendCodeButton"))

    const codeInput = await screen.findByTestId("forumCodeInput")
    expect(codeInput).toBeInTheDocument()
    expect(sendSpy).toHaveBeenCalledWith("docente@program.ar")
    expect(statusSpy).toHaveBeenCalledTimes(1)
  })

  test("Renders secondary account warning if another user is primary", async () => {
    LocalStorage.saveUser(buildMockUser({ id: "u2", nickName: "Lisa" }))

    jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(
      buildForumStatus({
        hasEmail: true,
        email: "docente@program.ar",
        isVerified: false,
        hasMultipleAccounts: true,
        isCurrentAccountPrimary: false,
        primaryAccountUsername: "tom1",
        canAccessForum: false
      })
    )

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const warningNotice = await screen.findByText(forumEs.secondaryAccountNotice)
    expect(warningNotice).toBeInTheDocument()
  })

  test("Pre-fills read-only email for single unverified user and transitions to OTP code input when send button is clicked", async () => {
    const { statusSpy, sendSpy } = setupEmailUser()

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const emailInput = await screen.findByTestId("forumEmailInput")
    const emailTextbox = within(emailInput).getByRole("textbox")
    expect(sendSpy).not.toHaveBeenCalled()
    expect(emailTextbox).toHaveValue("tom@program.ar")
    expect(emailTextbox).toBeDisabled()

    fireEvent.click(screen.getByTestId("sendCodeButton"))

    const codeInput = await screen.findByTestId("forumCodeInput")
    const verifyButton = await screen.findByTestId("verifyCodeButton")

    expect(codeInput).toBeInTheDocument()
    expect(verifyButton).toBeDisabled()
    expect(statusSpy).toHaveBeenCalledTimes(1)
  })

  test("Verifies 6-digit OTP code and redirects to forum", async () => {
    const windowOpenSpy = jest.spyOn(window, "open").mockImplementation(() => null)
    const onClose = jest.fn()
    setupEmailUser()

    const verifySpy = jest.spyOn(PilasBloquesApi, "verifyForumCode").mockResolvedValueOnce({
      ok: true,
      isPrimary: true,
      selectedPrimaryUsername: "tom",
      canAccessForum: true
    })

    renderComponent(<ForumAccessDialog open={true} onClose={onClose} />)
    await enterCodeAndSubmit("123456")

    await waitFor(() => {
      expect(windowOpenSpy).toHaveBeenCalledWith(PilasBloquesApi.forumURL, "_blank")
      expect(onClose).toHaveBeenCalledTimes(1)
    })
    expect(verifySpy).toHaveBeenCalledWith("123456", "tom@program.ar")
  })

  test("Keeps verify button disabled when code has only spaces", async () => {
    setupEmailUser()

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)
    fireEvent.click(await screen.findByTestId("sendCodeButton"))

    const codeInputContainer = await screen.findByTestId("forumCodeInput")
    fireEvent.change(within(codeInputContainer).getByRole("textbox"), {
      target: { value: "      " }
    })

    expect(screen.getByTestId("verifyCodeButton")).toBeDisabled()
  })

  test("Renders error state with retry button when getForumStatus fails", async () => {
    LocalStorage.saveUser(buildMockUser())

    jest.spyOn(PilasBloquesApi, "getForumStatus").mockRejectedValueOnce(new Error("Network Error"))

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const retryButton = await screen.findByTestId("retryButton")
    expect(retryButton).toBeInTheDocument()
  })

  test("Translates invalid verification code ApiError from backend", async () => {
    setupEmailUser()

    jest.spyOn(PilasBloquesApi, "verifyForumCode").mockRejectedValueOnce(
      new ApiError(400, "Invalid verification code")
    )

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)
    await enterCodeAndSubmit("000000")

    const translatedError = await screen.findByText(forumEs.errorInvalidCode)
    expect(translatedError).toBeInTheDocument()
    expect(screen.queryByText("Invalid verification code")).not.toBeInTheDocument()
  })

  test("Translates too many attempts ApiError from backend", async () => {
    setupEmailUser()

    jest.spyOn(PilasBloquesApi, "verifyForumCode").mockRejectedValueOnce(
      new ApiError(400, "Too many failed attempts. Please request a new code.")
    )

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)
    await enterCodeAndSubmit("000000")

    const translatedError = await screen.findByText(forumEs.errorTooManyAttempts)
    expect(translatedError).toBeInTheDocument()
  })

  test("Does not redirect to forum if dialog is closed while getForumSession is in flight", async () => {
    const windowOpenSpy = jest.spyOn(window, "open").mockImplementation(() => null)
    LocalStorage.saveUser(buildMockUser())
    jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(
      buildForumStatus({
        hasEmail: true,
        email: "tom@program.ar",
        isVerified: true,
        isCurrentAccountPrimary: true,
        canAccessForum: true
      })
    )

    let resolveSession!: () => void
    jest.spyOn(PilasBloquesApi, "getForumSession").mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveSession = resolve
        })
    )

    const onClose = jest.fn()
    const { rerender } = render(
      <I18nextProvider i18n={i18n}>
        <ForumAccessDialog open={true} onClose={onClose} />
      </I18nextProvider>
    )

    await waitFor(() => expect(PilasBloquesApi.getForumSession).toHaveBeenCalledTimes(1))

    rerender(
      <I18nextProvider i18n={i18n}>
        <ForumAccessDialog open={false} onClose={onClose} />
      </I18nextProvider>
    )

    await act(async () => {
      resolveSession()
      await Promise.resolve()
    })

    expect(windowOpenSpy).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  test("Preserves typed email and does not re-fetch status when language changes while open", async () => {
    LocalStorage.saveUser(buildMockUser())
    const statusSpy = jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(buildForumStatus())

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    const emailInput = await screen.findByTestId("forumEmailInput")
    const emailTextbox = within(emailInput).getByRole("textbox")
    fireEvent.change(emailTextbox, { target: { value: "nuevo@program.ar" } })

    await act(async () => {
      await i18n.changeLanguage("en-us")
    })

    expect(statusSpy).toHaveBeenCalledTimes(1)
    expect(within(screen.getByTestId("forumEmailInput")).getByRole("textbox")).toHaveValue(
      "nuevo@program.ar"
    )
  })

  test("Falls back to translated serverError for generic network errors on sendForumCode", async () => {
    LocalStorage.saveUser(buildMockUser())

    jest.spyOn(PilasBloquesApi, "getForumStatus").mockResolvedValueOnce(
      buildForumStatus({
        hasEmail: true,
        email: "tom@program.ar",
        isVerified: false,
        hasMultipleAccounts: false,
        isCurrentAccountPrimary: true,
        primaryAccountUsername: null,
        canAccessForum: false
      })
    )

    jest.spyOn(PilasBloquesApi, "sendForumCode").mockRejectedValueOnce(new Error("Failed to fetch"))

    renderComponent(<ForumAccessDialog open={true} onClose={jest.fn()} />)

    fireEvent.click(await screen.findByTestId("sendCodeButton"))

    const fallbackError = await screen.findByText(forumEs.serverError)
    expect(fallbackError).toBeInTheDocument()
    expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument()
  })
})

describe("translateForumError", () => {
  const identityTranslator = (key: string) => key

  test.each([
    ["Email is required", "errorEmailRequired"],
    ["Invalid email format", "errorInvalidEmail"],
    ["Verification code expired or not found", "errorCodeExpired"],
    ["Too many failed attempts. Please request a new code.", "errorTooManyAttempts"],
    ["Invalid verification code", "errorInvalidCode"]
  ])("maps backend ApiError %p to i18n key %p", (backendMessage, expectedKey) => {
    const error = new ApiError(400, backendMessage)
    expect(translateForumError(error, identityTranslator)).toBe(expectedKey)
  })

  test("maps unknown ApiError message to serverError", () => {
    const error = new ApiError(500, "Fatal server error.")
    expect(translateForumError(error, identityTranslator)).toBe("serverError")
  })

  test("maps generic Error and non-Error values to serverError", () => {
    expect(translateForumError(new Error("Failed to fetch"), identityTranslator)).toBe("serverError")
    expect(translateForumError("unexpected failure", identityTranslator)).toBe("serverError")
    expect(translateForumError(null, identityTranslator)).toBe("serverError")
  })
})

describe("forumFlowHelpers", () => {
  test("validateForumEmail handles empty, invalid, and valid emails", () => {
    expect(validateForumEmail("")).toBe("errorEmailRequired")
    expect(validateForumEmail("   ")).toBe("errorEmailRequired")
    expect(validateForumEmail("sin-arroba.com")).toBe("errorInvalidEmail")
    expect(validateForumEmail(" docente@program.ar ")).toBeNull()
  })

  test("validateForumCode requires the code length sent by the backend", () => {
    expect(validateForumCode("", 6)).toBe("errorInvalidCode")
    expect(validateForumCode("12345", 6)).toBe("errorInvalidCode")
    expect(validateForumCode(" 12345 ", 6)).toBe("errorInvalidCode")
    expect(validateForumCode("123456", 6)).toBeNull()
    expect(validateForumCode("1234", 4)).toBeNull()
  })

  test("validateForumCode only requires a non-empty code when the backend does not send codeLength", () => {
    expect(validateForumCode("")).toBe("errorInvalidCode")
    expect(validateForumCode("   ")).toBe("errorInvalidCode")
    expect(validateForumCode("123")).toBeNull()
  })

  test.each([
    [false, "Tom", ["primaryAccountWarning", { username: "Tom" }], "primaryAccountWarning:Tom"],
    [false, "", ["primaryAccountWarningGeneric"], "primaryAccountWarningGeneric"],
    [true, "Tom", ["multipleAccountsWarning", { username: "Tom" }], "multipleAccountsWarning:Tom"],
    [true, "", ["multipleAccountsWarningGeneric"], "multipleAccountsWarningGeneric"]
  ])(
    "getWarningMessage resolves key and options for hasMultipleAccounts=%s and username=%p",
    (hasMultipleAccounts, username, expectedCallArgs, expectedResult) => {
      const mockT = jest.fn((key: string, options?: Record<string, string>) =>
        options ? `${key}:${options.username}` : key
      )

      const result = getWarningMessage(hasMultipleAccounts, username, mockT)

      expect(mockT).toHaveBeenCalledWith(...expectedCallArgs)
      expect(result).toBe(expectedResult)
    }
  )
})

describe("isForumDevEnabled", () => {
  const originalLocation = window.location

  const setMockLocation = (search: string, hash = "") => {
    delete (window as { location?: Location }).location
    window.location = { ...originalLocation, search, hash }
  }

  beforeEach(() => {
    localStorage.clear()
    setMockLocation("")
  })

  afterAll(() => {
    window.location = originalLocation
  })

  test("returns false when no dev flag is present in localStorage or URL", () => {
    expect(isForumDevEnabled()).toBe(false)
  })

  test("returns true when dev_foro=true is in URL search without mutating localStorage", () => {
    setMockLocation("?dev_foro=true")
    expect(isForumDevEnabled()).toBe(true)
    expect(localStorage.getItem("PB_DEV_FORUM_ENABLED")).toBeNull()
  })

  test("returns true when foro_dev=true is in URL hash", () => {
    setMockLocation("", "#/?foro_dev=true")
    expect(isForumDevEnabled()).toBe(true)
  })

  test("returns false when dev_foro=false is passed even if persisted in localStorage", () => {
    LocalStorage.saveForumDevEnabled(true)
    setMockLocation("?dev_foro=false")
    expect(isForumDevEnabled()).toBe(false)
  })

  test("returns true if already persisted in localStorage", () => {
    LocalStorage.saveForumDevEnabled(true)
    expect(isForumDevEnabled()).toBe(true)
  })
})
