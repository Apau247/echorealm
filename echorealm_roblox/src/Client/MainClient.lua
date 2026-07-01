local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local StarterGui = game:GetService("StarterGui")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local char = player.Character or player.CharacterAdded:Wait()
local humanoid = char:WaitForChild("Humanoid")
local rootPart = char:WaitForChild("HumanoidRootPart")

local firstSpawn = true
local disableMovement = false

local Config = require(ReplicatedStorage.Config)
local RemoteEvents = ReplicatedStorage.RemoteEvents

StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Chat, false)
StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false)

humanoid.WalkSpeed = Config.World.WalkSpeed
humanoid.JumpPower = Config.World.JumpPower

local function createMainHUD()
	local gui = Instance.new("ScreenGui")
	gui.Name = "EchoRealmHUD"
	gui.ResetOnSpawn = false
	gui.Parent = player:WaitForChild("PlayerGui")

	local topBar = Instance.new("Frame")
	topBar.Size = UDim2.new(1, 0, 0, 48)
	topBar.Position = UDim2.new(0, 0, 0, 0)
	topBar.BackgroundColor3 = Config.Colors.Background
	topBar.BackgroundTransparency = 0.3
	topBar.BorderSizePixel = 0
	topBar.Parent = gui

	local logo = Instance.new("TextLabel")
	logo.Size = UDim2.new(0, 200, 1, 0)
	logo.Position = UDim2.new(0, 16, 0, 0)
	logo.BackgroundTransparency = 1
	logo.Text = "✦ EchoRealm"
	logo.TextColor3 = Color3.fromRGB(255, 107, 157)
	logo.TextScaled = true
	logo.Font = Enum.Font.GothamBold
	logo.TextXAlignment = Enum.TextXAlignment.Left
	logo.Parent = topBar

	local districtLabel = Instance.new("TextLabel")
	districtLabel.Size = UDim2.new(0, 140, 0, 28)
	districtLabel.Position = UDim2.new(0, 180, 0, 10)
	districtLabel.BackgroundColor3 = Color3.fromRGB(30, 30, 58)
	districtLabel.BorderSizePixel = 0
	districtLabel.Text = "Central Hub"
	districtLabel.TextColor3 = Config.Colors.TextDim
	districtLabel.Font = Enum.Font.Gotham
	districtLabel.TextSize = 14
	districtLabel.Parent = topBar

	local btnStudio = Instance.new("ImageButton")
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
	btnMissions.Position = UDim2.new(1, -80, 0, 6)
	btnMissions.Text = "★"
	btnMissions.Parent = topBar

	local springHint = Instance.new("TextLabel")
	springHint.Size = UDim2.new(0, 400, 0, 24)
	springHint.Position = UDim2.new(0.5, -200, 1, -36)
	springHint.BackgroundTransparency = 1
	springHint.Text = "WASD Move  •  E Studio  •  T Chat  •  M Missions  •  Shift Sprint"
	springHint.TextColor3 = Config.Colors.TextDim
	springHint.TextSize = 13
	springHint.Font = Enum.Font.Gotham
	springHint.TextTransparency = 0.5
	springHint.Parent = gui

	local welcomeLabel = Instance.new("TextLabel")
	welcomeLabel.Size = UDim2.new(0, 400, 0, 40)
	welcomeLabel.Position = UDim2.new(0.5, -200, 0.5, -20)
	welcomeLabel.BackgroundTransparency = 1
	welcomeLabel.Text = "✦ Welcome to EchoRealm ✦"
	welcomeLabel.TextColor3 = Config.Colors.Primary
	welcomeLabel.TextSize = 28
	welcomeLabel.Font = Enum.Font.GothamBold
	welcomeLabel.TextTransparency = 0
	welcomeLabel.Parent = gui

	task.wait(0.5)
	local tween = TweenService:Create(welcomeLabel, TweenInfo.new(2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
		TextTransparency = 1,
		Position = UDim2.new(0.5, -200, 0.3, -20),
	})
	tween:Play()
	task.wait(2.5)
	welcomeLabel:Destroy()

	return {
		gui = gui,
		districtLabel = districtLabel,
		btnStudio = btnStudio,
		btnMissions = btnMissions,
	}
end

local hud = createMainHUD()

RemoteEvents.PlayerDataEvent.OnClientEvent:Connect(function(eventType, data)
	if eventType == "welcome" then
		if data.message then
			print(data.message)
		end
		firstSpawn = false
	end
end)

RemoteEvents.DistrictChange.OnClientEvent:Connect(function(data)
	if hud and hud.districtLabel then
		hud.districtLabel.Text = data.label or "Central Hub"

		local tween = TweenService:Create(
			hud.districtLabel,
			TweenInfo.new(0.3, Enum.EasingStyle.Quad),
			{ TextColor3 = data.color or Config.Colors.Secondary }
		)
		tween:Play()

		task.wait(0.5)
		local tween2 = TweenService:Create(
			hud.districtLabel,
			TweenInfo.new(0.3, Enum.EasingStyle.Quad),
			{ TextColor3 = Config.Colors.TextDim }
		)
		tween2:Play()
	end
end)

hud.btnStudio.MouseButton1Click:Connect(function()
	local studio = require(script.Parent.StudioIDE)
	studio:toggle()
end)

hud.btnMissions.MouseButton1Click:Connect(function()
	local missions = require(script.Parent.Missions)
	missions:toggle()
end)

local sprinting = false
UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then return end
	if input.KeyCode == Enum.KeyCode.LeftShift then
		sprinting = true
		humanoid.WalkSpeed = Config.World.SprintSpeed
	elseif input.KeyCode == Enum.KeyCode.E then
		local studio = require(script.Parent.StudioIDE)
		studio:toggle()
	elseif input.KeyCode == Enum.KeyCode.T then
		local chat = require(script.Parent.ChatUI)
		chat:focus()
	elseif input.KeyCode == Enum.KeyCode.M then
		local missions = require(script.Parent.Missions)
		missions:toggle()
	end
end)

UserInputService.InputEnded:Connect(function(input)
	if input.KeyCode == Enum.KeyCode.LeftShift then
		sprinting = false
		humanoid.WalkSpeed = Config.World.WalkSpeed
	end
end)

local lastPosUpdate = 0
RunService.Heartbeat:Connect(function(dt)
	if disableMovement then return end
end)

print("✦ EchoRealm Client ready")
