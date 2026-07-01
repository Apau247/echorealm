local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local RemoteEvents = ReplicatedStorage.RemoteEvents
local Config = require(ReplicatedStorage.Config)

local Missions = {}
local isOpen = false
local missionProgress = {}

local function loadProgress()
	local success, data = pcall(function()
		return player:FindFirstChild("MissionData")
	end)
	if success and data then
		return data.Value
	end
	return "{}"
end

local function saveProgress(data)
	local jsonData = game:GetService("HttpService"):JSONEncode(data)
	local store = player:FindFirstChild("MissionData")
	if not store then
		store = Instance.new("StringValue")
		store.Name = "MissionData"
		store.Parent = player
	end
	store.Value = jsonData
end

local function createMissionsGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "EchoMissions"
	gui.ResetOnSpawn = false
	gui.Parent = player:WaitForChild("PlayerGui")

	local frame = Instance.new("Frame")
	frame.Name = "MissionsFrame"
	frame.Size = UDim2.new(0, 380, 0, 440)
	frame.Position = UDim2.new(1, -400, 0.5, -220)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BorderSizePixel = 0
	frame.Visible = false
	frame.Parent = gui

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 12)
	corner.Parent = frame

	local title = Instance.new("TextLabel")
	title.Size = UDim2.new(1, 0, 0, 44)
	title.BackgroundColor3 = Color3.fromRGB(26, 26, 42)
	title.BorderSizePixel = 0
	title.Text = "✦ Creative Missions"
	title.TextColor3 = Config.Colors.Primary
	title.TextSize = 20
	title.Font = Enum.Font.GothamBold
	title.Parent = frame

	local titleCorner = Instance.new("UICorner")
	titleCorner.CornerRadius = UDim.new(0, 12)
	titleCorner.Parent = title

	local closeBtn = Instance.new("TextButton")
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
	listFrame.ScrollBarImageColor3 = Color3.fromRGB(42, 42, 74)
	listFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
	listFrame.CanvasSize = UDim2.new(0, 0, 0, 0)
	listFrame.Parent = frame

	return {
		gui = gui,
		frame = frame,
		listFrame = listFrame,
		closeBtn = closeBtn,
	}
end

local gui = createMissionsGUI()

function Missions:toggle()
	isOpen = not isOpen
	gui.frame.Visible = isOpen
	self:render()
end

function Missions:render()
	for _, child in ipairs(gui.listFrame:GetChildren()) do
		if child:IsA("Frame") then
			child:Destroy()
		end
	end

	local y = 0
	for i, mission in ipairs(Config.Missions) do
		local completed = missionProgress[mission.id] or false

		local card = Instance.new("Frame")
		card.Size = UDim2.new(1, -8, 0, 90)
		card.Position = UDim2.new(0, 4, 0, y)
		card.BackgroundColor3 = completed and
			Color3.fromRGB(20, 50, 30) or
			Color3.fromRGB(26, 26, 46)
		card.BorderSizePixel = 0
		card.Parent = gui.listFrame

		local cardCorner = Instance.new("UICorner")
		cardCorner.CornerRadius = UDim.new(0, 8)
		cardCorner.Parent = card

		local title = Instance.new("TextLabel")
		title.Size = UDim2.new(1, -16, 0, 24)
		title.Position = UDim2.new(0, 8, 0, 4)
		title.BackgroundTransparency = 1
		title.Text = (completed and "✓ " or "") .. mission.title
		title.TextColor3 = completed and
			Config.Colors.Success or
			Config.Colors.Text
		title.TextSize = 16
		title.Font = Enum.Font.GothamBold
		title.TextXAlignment = Enum.TextXAlignment.Left
		title.Parent = card

		local desc = Instance.new("TextLabel")
		desc.Size = UDim2.new(1, -16, 0, 20)
		desc.Position = UDim2.new(0, 8, 0, 30)
		desc.BackgroundTransparency = 1
		desc.Text = mission.description
		desc.TextColor3 = Config.Colors.TextDim
		desc.TextSize = 13
		desc.Font = Enum.Font.Gotham
		desc.TextXAlignment = Enum.TextXAlignment.Left
		desc.Parent = card

		local reward = Instance.new("TextLabel")
		reward.Size = UDim2.new(1, -16, 0, 20)
		reward.Position = UDim2.new(0, 8, 0, 52)
		reward.BackgroundTransparency = 1
		reward.Text = "🏆 " .. mission.reward
		reward.TextColor3 = Config.Colors.Warning
		reward.TextSize = 13
		reward.Font = Enum.Font.Gotham
		reward.TextXAlignment = Enum.TextXAlignment.Left
		reward.Parent = card

		local statusText = completed and "Completed" or "In Progress"
		local statusLabel = Instance.new("TextLabel")
		statusLabel.Size = UDim2.new(0, 100, 0, 20)
		statusLabel.Position = UDim2.new(1, -108, 0, 52)
		statusLabel.BackgroundTransparency = 1
		statusLabel.Text = statusText
		statusLabel.TextColor3 = completed and
			Config.Colors.Success or
			Config.Colors.TextDim
		statusLabel.TextSize = 12
		statusLabel.Font = Enum.Font.Gotham
		statusLabel.TextXAlignment = Enum.TextXAlignment.Right
		statusLabel.Parent = card

		y = y + 98
	end

	gui.listFrame.CanvasSize = UDim2.new(0, 0, 0, y)
end

function Missions:complete(missionId)
	missionProgress[missionId] = true
	saveProgress(missionProgress)
	self:render()

	for _, mission in ipairs(Config.Missions) do
		if mission.id == missionId then
			local particles = require(script.Parent.ParticleEffects)
			particles:burstAtPlayer(Color3.fromRGB(255, 215, 0))

			RemoteEvents.MissionComplete:FireServer(missionId)
			break
		end
	end
end

function Missions:checkCompletion()
	local char = player.Character
	if not char then return end
	local root = char:FindFirstChild("HumanoidRootPart")
	if not root then return end

	local pos = root.Position
	local distanceFromSpawn = (pos - Config.World.SpawnPosition).Magnitude

	for i, mission in ipairs(Config.Missions) do
		if missionProgress[mission.id] then continue end

		if mission.id == "first_steps" and distanceFromSpawn >= (mission.requiredDistance or 100) then
			self:complete(mission.id)
		end

		if mission.id == "code_master" then
			local data = player:FindFirstChild("LastCodeExecuted")
			if data and data.Value == true then
				self:complete(mission.id)
			end
		end

		if mission.id == "social_butterfly" then
			local data = player:FindFirstChild("HasSentChat")
			if data and data.Value == true then
				self:complete(mission.id)
			end
		end
	end
end

gui.closeBtn.MouseButton1Click:Connect(function()
	Missions:toggle()
end)

local lastCheck = 0
game:GetService("RunService").Heartbeat:Connect(function()
	lastCheck += 1
	if lastCheck % 60 == 0 then
		Missions:checkCompletion()
	end
end)

return Missions
