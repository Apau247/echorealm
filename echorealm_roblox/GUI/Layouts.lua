-- EchoRealm GUI Layout Helper
-- Use this script IN Roblox Studio to generate all required GUI elements
-- Run it once from the command bar or a Script in ServerScriptService

local StarterGui = game:GetService("StarterGui")
local Config = require(game:GetService("ReplicatedStorage").Config)

local function createMainHUD()
	local gui = Instance.new("ScreenGui")
	gui.Name = "MainHUD"
	gui.ResetOnSpawn = false

	local topBar = Instance.new("Frame")
	topBar.Name = "TopBar"
	topBar.Size = UDim2.new(1, 0, 0, 48)
	topBar.BackgroundColor3 = Config.Colors.Background
	topBar.BackgroundTransparency = 0.3
	topBar.BorderSizePixel = 0
	topBar.Parent = gui

	local logo = Instance.new("TextLabel")
	logo.Name = "Logo"
	logo.Size = UDim2.new(0, 200, 1, 0)
	logo.Position = UDim2.new(0, 16, 0, 0)
	logo.BackgroundTransparency = 1
	logo.Text = "✦ EchoRealm"
	logo.TextColor3 = Config.Colors.Primary
	logo.TextScaled = true
	logo.Font = Enum.Font.GothamBold
	logo.TextXAlignment = Enum.TextXAlignment.Left
	logo.Parent = topBar

	local districtLabel = Instance.new("TextLabel")
	districtLabel.Name = "DistrictLabel"
	districtLabel.Size = UDim2.new(0, 140, 0, 28)
	districtLabel.Position = UDim2.new(0, 180, 0, 10)
	districtLabel.BackgroundColor3 = Color3.fromRGB(30, 30, 58)
	districtLabel.BorderSizePixel = 0
	districtLabel.Text = "Central Hub"
	districtLabel.TextColor3 = Config.Colors.TextDim
	districtLabel.Font = Enum.Font.Gotham
	districtLabel.TextSize = 14
	districtLabel.Parent = topBar

	local btnStudio = Instance.new("TextButton")
	btnStudio.Name = "BtnStudio"
	btnStudio.Size = UDim2.new(0, 36, 0, 36)
	btnStudio.Position = UDim2.new(1, -120, 0, 6)
	btnStudio.BackgroundColor3 = Config.Colors.Surface
	btnStudio.BorderSizePixel = 0
	btnStudio.Text = "✎"
	btnStudio.TextColor3 = Config.Colors.Text
	btnStudio.TextSize = 20
	btnStudio.Font = Enum.Font.GothamBold
	btnStudio.Parent = topBar

	local btnMissions = btnStudio:Clone()
	btnMissions.Name = "BtnMissions"
	btnMissions.Position = UDim2.new(1, -80, 0, 6)
	btnMissions.Text = "★"
	btnMissions.Parent = topBar

	local controlsHint = Instance.new("TextLabel")
	controlsHint.Name = "ControlsHint"
	controlsHint.Size = UDim2.new(0, 500, 0, 24)
	controlsHint.Position = UDim2.new(0.5, -250, 1, -36)
	controlsHint.BackgroundTransparency = 1
	controlsHint.Text = "WASD Move  •  E Studio  •  T Chat  •  M Missions  •  Shift Sprint"
	controlsHint.TextColor3 = Config.Colors.TextDim
	controlsHint.TextSize = 13
	controlsHint.Font = Enum.Font.Gotham
	controlsHint.TextTransparency = 0.5
	controlsHint.Parent = gui

	gui.Parent = StarterGui
	print("✓ MainHUD created")
end

local function createStudioGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "StudioGUI"
	gui.ResetOnSpawn = false

	local frame = Instance.new("Frame")
	frame.Name = "MainFrame"
	frame.Size = UDim2.new(0, 600, 0, 500)
	frame.Position = UDim2.new(0.5, -300, 0.5, -250)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BorderSizePixel = 0
	frame.Visible = false
	frame.Parent = gui

	local title = Instance.new("TextLabel")
	title.Name = "Title"
	title.Size = UDim2.new(1, 0, 0, 44)
	title.BackgroundColor3 = Color3.fromRGB(26, 26, 42)
	title.BorderSizePixel = 0
	title.Text = "✦ Gaming Studio"
	title.TextColor3 = Config.Colors.Primary
	title.TextSize = 18
	title.Font = Enum.Font.GothamBold
	title.Parent = frame

	local closeBtn = Instance.new("TextButton")
	closeBtn.Name = "CloseBtn"
	closeBtn.Size = UDim2.new(0, 32, 0, 32)
	closeBtn.Position = UDim2.new(1, -40, 0, 6)
	closeBtn.BackgroundTransparency = 1
	closeBtn.Text = "✕"
	closeBtn.TextColor3 = Config.Colors.TextDim
	closeBtn.TextSize = 20
	closeBtn.Font = Enum.Font.GothamBold
	closeBtn.Parent = title

	local codeBox = Instance.new("TextBox")
	codeBox.Name = "CodeBox"
	codeBox.Size = UDim2.new(1, -24, 1, -108)
	codeBox.Position = UDim2.new(0, 12, 0, 52)
	codeBox.BackgroundColor3 = Color3.fromRGB(14, 14, 30)
	codeBox.BorderSizePixel = 0
	codeBox.Text = "-- Write Lua code here"
	codeBox.TextColor3 = Color3.fromRGB(200, 200, 220)
	codeBox.TextSize = 15
	codeBox.Font = Enum.Font.Code
	codeBox.TextXAlignment = Enum.TextXAlignment.Left
	codeBox.TextYAlignment = Enum.TextYAlignment.Top
	codeBox.MultiLine = true
	codeBox.ClearTextOnFocus = false
	codeBox.Parent = frame

	local outputFrame = Instance.new("Frame")
	outputFrame.Name = "OutputFrame"
	outputFrame.Size = UDim2.new(1, -24, 0, 28)
	outputFrame.Position = UDim2.new(0, 12, 1, -80)
	outputFrame.BackgroundColor3 = Color3.fromRGB(14, 14, 30)
	outputFrame.BorderSizePixel = 0
	outputFrame.Parent = frame

	local outputLabel = Instance.new("TextLabel")
	outputLabel.Name = "OutputLabel"
	outputLabel.Size = UDim2.new(1, -16, 1, 0)
	outputLabel.Position = UDim2.new(0, 8, 0, 0)
	outputLabel.BackgroundTransparency = 1
	outputLabel.Text = "Ready to create..."
	outputLabel.TextColor3 = Config.Colors.TextDim
	outputLabel.TextSize = 13
	outputLabel.Font = Enum.Font.Code
	outputLabel.TextXAlignment = Enum.TextXAlignment.Left
	outputLabel.Parent = outputFrame

	local executeBtn = Instance.new("TextButton")
	executeBtn.Name = "ExecuteBtn"
	executeBtn.Size = UDim2.new(0, 120, 0, 32)
	executeBtn.Position = UDim2.new(0, 12, 1, -40)
	executeBtn.BackgroundColor3 = Config.Colors.Primary
	executeBtn.BorderSizePixel = 0
	executeBtn.Text = "✦ Inject Code"
	executeBtn.TextColor3 = Color3.fromRGB(255, 255, 255)
	executeBtn.TextSize = 15
	executeBtn.Font = Enum.Font.GothamBold
	executeBtn.Parent = frame

	gui.Parent = StarterGui
	print("✓ StudioGUI created")
end

local function createChatGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "ChatFrame"
	gui.ResetOnSpawn = false

	local frame = Instance.new("Frame")
	frame.Name = "ChatFrame"
	frame.Size = UDim2.new(0, 360, 0, 240)
	frame.Position = UDim2.new(0, 16, 1, -260)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BackgroundTransparency = 0.2
	frame.BorderSizePixel = 0
	frame.Parent = gui

	local messagesFrame = Instance.new("ScrollingFrame")
	messagesFrame.Name = "Messages"
	messagesFrame.Size = UDim2.new(1, -16, 1, -48)
	messagesFrame.Position = UDim2.new(0, 8, 0, 8)
	messagesFrame.BackgroundTransparency = 1
	messagesFrame.BorderSizePixel = 0
	messagesFrame.ScrollBarThickness = 4
	messagesFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
	messagesFrame.Parent = frame

	local textBox = Instance.new("TextBox")
	textBox.Name = "Input"
	textBox.Size = UDim2.new(1, -16, 0, 32)
	textBox.Position = UDim2.new(0, 8, 1, -40)
	textBox.BackgroundColor3 = Color3.fromRGB(22, 22, 42)
	textBox.BorderSizePixel = 0
	textBox.Text = ""
	textBox.PlaceholderText = "Chat (Enter to send)..."
	textBox.PlaceholderColor3 = Color3.fromRGB(136, 136, 170)
	textBox.TextColor3 = Config.Colors.Text
	textBox.TextSize = 14
	textBox.Font = Enum.Font.Gotham
	textBox.ClearTextOnFocus = false
	textBox.Parent = frame

	gui.Parent = StarterGui
	print("✓ ChatFrame created")
end

local function createMissionsGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "MissionsFrame"
	gui.ResetOnSpawn = false

	local frame = Instance.new("Frame")
	frame.Name = "MissionsFrame"
	frame.Size = UDim2.new(0, 380, 0, 440)
	frame.Position = UDim2.new(1, -400, 0.5, -220)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BorderSizePixel = 0
	frame.Visible = false
	frame.Parent = gui

	local title = Instance.new("TextLabel")
	title.Name = "Title"
	title.Size = UDim2.new(1, 0, 0, 44)
	title.BackgroundColor3 = Color3.fromRGB(26, 26, 42)
	title.BorderSizePixel = 0
	title.Text = "✦ Creative Missions"
	title.TextColor3 = Config.Colors.Primary
	title.TextSize = 20
	title.Font = Enum.Font.GothamBold
	title.Parent = frame

	local closeBtn = Instance.new("TextButton")
	closeBtn.Name = "CloseBtn"
	closeBtn.Size = UDim2.new(0, 32, 0, 32)
	closeBtn.Position = UDim2.new(1, -40, 0, 6)
	closeBtn.BackgroundTransparency = 1
	closeBtn.Text = "✕"
	closeBtn.TextColor3 = Config.Colors.TextDim
	closeBtn.TextSize = 20
	closeBtn.Font = Enum.Font.GothamBold
	closeBtn.Parent = title

	local listFrame = Instance.new("ScrollingFrame")
	listFrame.Name = "List"
	listFrame.Size = UDim2.new(1, -16, 1, -60)
	listFrame.Position = UDim2.new(0, 8, 0, 52)
	listFrame.BackgroundTransparency = 1
	listFrame.BorderSizePixel = 0
	listFrame.ScrollBarThickness = 4
	listFrame.Parent = frame

	gui.Parent = StarterGui
	print("✓ MissionsFrame created")
end

local function createAll()
	createMainHUD()
	createStudioGUI()
	createChatGUI()
	createMissionsGUI()
	print("\n✦ All EchoRealm GUI elements created!")
	print("→ Open StarterGui to see them")
	print("→ Attach LocalScripts to hook up functionality")
end

return {
	createMainHUD = createMainHUD,
	createStudioGUI = createStudioGUI,
	createChatGUI = createChatGUI,
	createMissionsGUI = createMissionsGUI,
	createAll = createAll,
}
