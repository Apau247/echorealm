local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")
local TextService = game:GetService("TextService")

local player = Players.LocalPlayer
local RemoteEvents = ReplicatedStorage.RemoteEvents
local Config = require(ReplicatedStorage.Config)

local StudioIDE = {}
local isOpen = false
local currentCode = ""
local syntaxCache = {}

local defaultCode = [[-- EchoRealm Studio — Write Lua code and Inject it into the world!
-- All Three.js-style helpers available:

-- Spawn a glowing red cube at your position
local cube = Part({
	Color = Color3.fromRGB(255, 50, 50),
	Material = Enum.Material.Neon,
	Size = Vector3.new(3, 3, 3),
	Position = player.Character.HumanoidRootPart.Position + Vector3.new(5, 1, 0),
})
cube.Anchored = true

-- Add sparkles!
createSparkles(cube)

-- Play a sound
sound("rbxassetid://9120387401", cube, 0.5)

print("✦ Creation spawned!")

-- Tips:
-- Part({...}), Sphere({...}), Wedge({...}), Cylinder({...})
-- createFire(parent, size, heat)
-- tween(obj, {Time=1, Style="Bounce"}, {Position=Vector3.new(0,10,0)})
]]

local function createStudioGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "StudioIDE"
	gui.ResetOnSpawn = false
	gui.Parent = player:WaitForChild("PlayerGui")

	local frame = Instance.new("Frame")
	frame.Name = "MainFrame"
	frame.Size = UDim2.new(0, 600, 0, 500)
	frame.Position = UDim2.new(0.5, -300, 0.5, -250)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BorderSizePixel = 0
	frame.Visible = false
	frame.Parent = gui

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 12)
	corner.Parent = frame

	local topBar = Instance.new("Frame")
	topBar.Size = UDim2.new(1, 0, 0, 44)
	topBar.BackgroundColor3 = Color3.fromRGB(26, 26, 42)
	topBar.BorderSizePixel = 0
	topBar.Parent = frame

	local topBarCorner = Instance.new("UICorner")
	topBarCorner.CornerRadius = UDim.new(0, 12)
	topBarCorner.Parent = topBar

	local bottomBar = Instance.new("Frame")
	bottomBar.Size = UDim2.new(1, 0, 0, 44)
	bottomBar.Position = UDim2.new(0, 0, 1, -44)
	bottomBar.BackgroundColor3 = Color3.fromRGB(26, 26, 42)
	bottomBar.BorderSizePixel = 0
	bottomBar.Parent = frame

	local bottomBarCorner = Instance.new("UICorner")
	bottomBarCorner.CornerRadius = UDim.new(0, 12)
	bottomBarCorner.Parent = bottomBar

	local title = Instance.new("TextLabel")
	title.Size = UDim2.new(0, 200, 1, 0)
	title.Position = UDim2.new(0, 16, 0, 0)
	title.BackgroundTransparency = 1
	title.Text = "✦ Gaming Studio"
	title.TextColor3 = Config.Colors.Primary
	title.TextSize = 18
	title.Font = Enum.Font.GothamBold
	title.TextXAlignment = Enum.TextXAlignment.Left
	title.Parent = topBar

	local closeBtn = Instance.new("TextButton")
	closeBtn.Size = UDim2.new(0, 32, 0, 32)
	closeBtn.Position = UDim2.new(1, -40, 0, 6)
	closeBtn.BackgroundTransparency = 1
	closeBtn.Text = "✕"
	closeBtn.TextColor3 = Config.Colors.TextDim
	closeBtn.TextSize = 20
	closeBtn.Font = Enum.Font.GothamBold
	closeBtn.Parent = topBar

	local codeBox = Instance.new("TextBox")
	codeBox.Name = "CodeBox"
	codeBox.Size = UDim2.new(1, -24, 1, -108)
	codeBox.Position = UDim2.new(0, 12, 0, 52)
	codeBox.BackgroundColor3 = Color3.fromRGB(14, 14, 30)
	codeBox.BorderSizePixel = 0
	codeBox.Text = defaultCode
	codeBox.TextColor3 = Color3.fromRGB(200, 200, 220)
	codeBox.TextSize = 15
	codeBox.Font = Enum.Font.Code
	codeBox.TextXAlignment = Enum.TextXAlignment.Left
	codeBox.TextYAlignment = Enum.TextYAlignment.Top
	codeBox.MultiLine = true
	codeBox.ClearTextOnFocus = false
	codeBox.Parent = frame

	local codeBoxCorner = Instance.new("UICorner")
	codeBoxCorner.CornerRadius = UDim.new(0, 8)
	codeBoxCorner.Parent = codeBox

	local lineNumbers = Instance.new("ScrollingFrame")
	lineNumbers.Name = "LineNumbers"
	lineNumbers.Size = UDim2.new(0, 40, 1, 0)
	lineNumbers.Position = UDim2.new(0, 12, 0, 52)
	lineNumbers.BackgroundTransparency = 1
	lineNumbers.BorderSizePixel = 0
	lineNumbers.ScrollBarThickness = 0
	lineNumbers.AutomaticCanvasSize = Enum.AutomaticSize.Y
	lineNumbers.Parent = frame

	local outputFrame = Instance.new("Frame")
	outputFrame.Name = "OutputFrame"
	outputFrame.Size = UDim2.new(1, -24, 0, 28)
	outputFrame.Position = UDim2.new(0, 12, 1, -80)
	outputFrame.BackgroundColor3 = Color3.fromRGB(14, 14, 30)
	outputFrame.BorderSizePixel = 0
	outputFrame.Parent = frame

	local outputCorner = Instance.new("UICorner")
	outputCorner.CornerRadius = UDim.new(0, 6)
	outputCorner.Parent = outputFrame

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
	executeBtn.Parent = bottomBar

	local executeCorner = Instance.new("UICorner")
	executeCorner.CornerRadius = UDim.new(0, 8)
	executeCorner.Parent = executeBtn

	local clearBtn = Instance.new("TextButton")
	clearBtn.Name = "ClearBtn"
	clearBtn.Size = UDim2.new(0, 80, 0, 32)
	clearBtn.Position = UDim2.new(0, 144, 1, -40)
	clearBtn.BackgroundColor3 = Color3.fromRGB(40, 40, 60)
	clearBtn.BorderSizePixel = 0
	clearBtn.Text = "Clear"
	clearBtn.TextColor3 = Config.Colors.TextDim
	clearBtn.TextSize = 14
	clearBtn.Font = Enum.Font.Gotham
	clearBtn.Parent = bottomBar

	local clearCorner = Instance.new("UICorner")
	clearCorner.CornerRadius = UDim.new(0, 8)
	clearCorner.Parent = clearBtn

	local templateBtn = Instance.new("TextButton")
	templateBtn.Name = "TemplateBtn"
	templateBtn.Size = UDim2.new(0, 80, 0, 32)
	templateBtn.Position = UDim2.new(0, 236, 1, -40)
	templateBtn.BackgroundColor3 = Color3.fromRGB(40, 40, 60)
	templateBtn.BorderSizePixel = 0
	templateBtn.Text = "Templates"
	templateBtn.TextColor3 = Config.Colors.TextDim
	templateBtn.TextSize = 14
	templateBtn.Font = Enum.Font.Gotham
	templateBtn.Parent = bottomBar

	local templateCorner = Instance.new("UICorner")
	templateCorner.CornerRadius = UDim.new(0, 8)
	templateCorner.Parent = templateBtn

	local backdrop = Instance.new("Frame")
	backdrop.Name = "Backdrop"
	backdrop.Size = UDim2.new(1, 0, 1, 0)
	backdrop.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
	backdrop.BackgroundTransparency = 0.5
	backdrop.Visible = false
	backdrop.Parent = gui

	return {
		gui = gui,
		frame = frame,
		codeBox = codeBox,
		executeBtn = executeBtn,
		clearBtn = clearBtn,
		templateBtn = templateBtn,
		closeBtn = closeBtn,
		outputLabel = outputLabel,
		backdrop = backdrop,
	}
end

local gui = createStudioGUI()

function StudioIDE:toggle()
	isOpen = not isOpen
	gui.frame.Visible = isOpen
	gui.backdrop.Visible = isOpen

	if isOpen then
		gui.frame:TweenPosition(
			UDim2.new(0.5, -300, 0.5, -250),
			Enum.EasingDirection.Out,
			Enum.EasingStyle.Back,
			0.4,
			true
		)
		gui.codeBox:CaptureFocus()

		UserInputService.MouseBehavior = Enum.MouseBehavior.Default
	else
		UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter
	end
end

function StudioIDE:setOutput(text, isError)
	gui.outputLabel.Text = text
	gui.outputLabel.TextColor3 = isError and
		Color3.fromRGB(255, 80, 80) or
		Config.Colors.Success
end

function StudioIDE:insertTemplate(templateName)
	local templates = {
		["Spawn Part"] = [[-- Spawn a glowing part
local p = Part({
	Color = Color3.fromRGB(255, 107, 157),
	Material = Enum.Material.Neon,
	Size = Vector3.new(4, 1, 4),
	Position = player.Character.HumanoidRootPart.Position + Vector3.new(5, 1, 0),
})
p.Anchored = true
createSparkles(p)
print("Part spawned!")]],
		["Fire Effect"] = [[-- Create a fire effect
local p = Part({
	Color = Color3.fromRGB(255, 100, 0),
	Size = Vector3.new(2, 0.5, 2),
	Position = player.Character.HumanoidRootPart.Position + Vector3.new(3, 0, 3),
})
p.Anchored = true
createFire(p, 8, 15)
sound("rbxassetid://9120387401", p)
print("🔥 Fire created!")]],
		["Rainbow Spire"] = [[-- Rainbow tower
for i = 1, 10 do
	local hue = i / 10
	local p = Part({
		Color = Color3.fromHSV(hue, 0.8, 0.9),
		Size = Vector3.new(2, 1, 2),
		Position = player.Character.HumanoidRootPart.Position + Vector3.new(0, i * 1.5, 5),
	})
	p.Anchored = true
	p.Material = Enum.Material.Glass

	tween(p, {Time = 0.5, Style = "Bounce"}, {
		Size = Vector3.new(2.5, 1, 2.5),
	})
end
print("🌈 Rainbow built!")]],
		["Floating Island"] = [[-- Floating island
local base = Part({
	Color = Color3.fromRGB(100, 180, 100),
	Size = Vector3.new(10, 2, 10),
	Position = player.Character.HumanoidRootPart.Position + Vector3.new(0, 10, 8),
})
base.Anchored = true
base.Orientation = Vector3.new(0, 0, math.random(-5, 5))

local glow = Part({
	Color = Color3.fromRGB(0, 255, 200),
	Size = Vector3.new(8, 0.5, 8),
	Position = base.Position - Vector3.new(0, 2, 0),
})
glow.Anchored = true
glow.Material = Enum.Material.Neon
glow.Transparency = 0.4
print("🏝️ Island floating!")]],
	}

	local code = templates[templateName]
	if code then
		gui.codeBox.Text = code
		StudioIDE:setOutput("Template loaded: " .. templateName)
	end
end

gui.executeBtn.MouseButton1Click:Connect(function()
	local code = gui.codeBox.Text
	if #code < 3 then
		StudioIDE:setOutput("Write some code first!", true)
		return
	end

	StudioIDE:setOutput("Injecting...")

	RemoteEvents.ExecuteCode:FireServer(code)
end)

gui.closeBtn.MouseButton1Click:Connect(function()
	StudioIDE:toggle()
end)

gui.backdrop.MouseButton1Click:Connect(function()
	StudioIDE:toggle()
end)

gui.clearBtn.MouseButton1Click:Connect(function()
	gui.codeBox.Text = ""
	StudioIDE:setOutput("Cleared")
end)

gui.templateBtn.MouseButton1Click:Connect(function()
	local menu = Instance.new("Frame")
	menu.Size = UDim2.new(0, 200, 0, 180)
	menu.Position = UDim2.new(0, 0, 1, 4)
	menu.BackgroundColor3 = Color3.fromRGB(30, 30, 50)
	menu.BorderSizePixel = 0
	menu.Parent = gui.templateBtn

	local menuCorner = Instance.new("UICorner")
	menuCorner.CornerRadius = UDim.new(0, 8)
	menuCorner.Parent = menu

	local templates = {"Spawn Part", "Fire Effect", "Rainbow Spire", "Floating Island"}
	for i, name in ipairs(templates) do
		local btn = Instance.new("TextButton")
		btn.Size = UDim2.new(1, -16, 0, 36)
		btn.Position = UDim2.new(0, 8, 0, (i - 1) * 40 + 8)
		btn.BackgroundTransparency = 1
		btn.Text = name
		btn.TextColor3 = Config.Colors.Text
		btn.TextSize = 14
		btn.Font = Enum.Font.Gotham
		btn.TextXAlignment = Enum.TextXAlignment.Left
		btn.Parent = menu

		btn.MouseButton1Click:Connect(function()
			StudioIDE:insertTemplate(name)
			menu:Destroy()
		end)
	end

	gui.frame.Size = UDim2.new(0, 600, 0, 500)
end)

RemoteEvents.CodeResult.OnClientEvent:Connect(function(data)
	if data.success then
		StudioIDE:setOutput("✦ Injected! " .. (data.result or ""))
		local particles = require(script.Parent.ParticleEffects)
		particles:burstAtPlayer(Color3.fromRGB(107, 203, 255))
	else
		StudioIDE:setOutput("❌ Error: " .. (data.error or "Unknown error"), true)
	end
end)

UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if isOpen and input.KeyCode == Enum.KeyCode.Escape then
		StudioIDE:toggle()
	end
	if isOpen and input.KeyCode == Enum.KeyCode.F5 then
		gui.executeBtn:FireServer(gui.codeBox.Text)
	end
	if isOpen and input.KeyCode == Enum.KeyCode.Tab then
		input:Consume()
	end
end)

return StudioIDE
