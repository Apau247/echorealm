local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local RemoteEvents = ReplicatedStorage.RemoteEvents
local Config = require(ReplicatedStorage.Config)

local ChatUI = {}
local isOpen = false

local function createChatGUI()
	local gui = Instance.new("ScreenGui")
	gui.Name = "EchoChat"
	gui.ResetOnSpawn = false
	gui.Parent = player:WaitForChild("PlayerGui")

	local frame = Instance.new("Frame")
	frame.Name = "ChatFrame"
	frame.Size = UDim2.new(0, 360, 0, 240)
	frame.Position = UDim2.new(0, 16, 1, -260)
	frame.BackgroundColor3 = Config.Colors.Surface
	frame.BackgroundTransparency = 0.2
	frame.BorderSizePixel = 0
	frame.Parent = gui

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 10)
	corner.Parent = frame

	local messagesFrame = Instance.new("ScrollingFrame")
	messagesFrame.Name = "Messages"
	messagesFrame.Size = UDim2.new(1, -16, 1, -48)
	messagesFrame.Position = UDim2.new(0, 8, 0, 8)
	messagesFrame.BackgroundTransparency = 1
	messagesFrame.BorderSizePixel = 0
	messagesFrame.ScrollBarThickness = 4
	messagesFrame.ScrollBarImageColor3 = Color3.fromRGB(42, 42, 74)
	messagesFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
	messagesFrame.CanvasSize = UDim2.new(0, 0, 0, 0)
	messagesFrame.Parent = frame

	local inputFrame = Instance.new("Frame")
	inputFrame.Size = UDim2.new(1, -16, 0, 32)
	inputFrame.Position = UDim2.new(0, 8, 1, -40)
	inputFrame.BackgroundColor3 = Color3.fromRGB(22, 22, 42)
	inputFrame.BorderSizePixel = 0
	inputFrame.Parent = frame

	local inputCorner = Instance.new("UICorner")
	inputCorner.CornerRadius = UDim.new(0, 8)
	inputCorner.Parent = inputFrame

	local textBox = Instance.new("TextBox")
	textBox.Name = "Input"
	textBox.Size = UDim2.new(1, -8, 1, 0)
	textBox.Position = UDim2.new(0, 8, 0, 0)
	textBox.BackgroundTransparency = 1
	textBox.Text = ""
	textBox.PlaceholderText = "Chat (Enter to send)..."
	textBox.PlaceholderColor3 = Color3.fromRGB(136, 136, 170)
	textBox.TextColor3 = Config.Colors.Text
	textBox.TextSize = 14
	textBox.Font = Enum.Font.Gotham
	textBox.ClearTextOnFocus = false
	textBox.Parent = inputFrame

	return {
		gui = gui,
		frame = frame,
		messagesFrame = messagesFrame,
		textBox = textBox,
	}
end

local gui = createChatGUI()

function ChatUI:focus()
	isOpen = true
	gui.frame.Visible = true
	gui.textBox:CaptureFocus()
end

function ChatUI:send(message)
	if #message < 1 then return end

	local events = ReplicatedStorage.RemoteEvents
	events.ChatEvent:FireServer(message)
end

function ChatUI:addMessage(data)
	local label = Instance.new("TextLabel")
	label.Size = UDim2.new(1, -8, 0, 0)
	label.Position = UDim2.new(0, 4, 0, 0)
	label.BackgroundTransparency = 1
	label.Text = "<b>" .. data.username .. "</b>  " .. data.message
	label.RichText = true
	label.TextColor3 = Config.Colors.Text
	label.TextSize = 14
	label.Font = Enum.Font.Gotham
	label.TextXAlignment = Enum.TextXAlignment.Left
	label.TextWrapped = true
	label.AutomaticSize = Enum.AutomaticSize.Y
	label.Parent = gui.messagesFrame

	local size = label.TextBounds
	label.Size = UDim2.new(1, -8, 0, size.Y + 4)

	task.wait()
	gui.messagesFrame.CanvasSize = UDim2.new(0, 0, 0, gui.messagesFrame.CanvasSize.Y.Offset + size.Y + 8)
	gui.messagesFrame.ScrollBarImageColor3 = Color3.fromRGB(42, 42, 74)

	task.wait(0.05)
	gui.messagesFrame.CanvasPosition = Vector2.new(
		0,
		gui.messagesFrame.CanvasSize.Y.Offset
	)

	pcall(function()
		for _, child in ipairs(gui.messagesFrame:GetChildren()) do
			if child:IsA("TextLabel") then
				local count = 0
				for _, c in ipairs(gui.messagesFrame:GetChildren()) do
					if c:IsA("TextLabel") then
						count = count + 1
					end
				end
				if count > 50 and child ~= gui.messagesFrame:GetChildren()[1] then
					child:Destroy()
					break
				end
			end
		end
	end)
end

function ChatUI:addSystemMessage(text)
	self:addMessage({
		username = "✦ System",
		message = text,
	})
end

gui.textBox.FocusLost:Connect(function(enterPressed)
	if enterPressed then
		local text = gui.textBox.Text:gsub("^%s+", ""):gsub("%s+$", "")
		if #text > 0 then
			self.send(text)
			gui.textBox.Text = ""
		end
	end
	isOpen = false
	gui.frame.Visible = false
	UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter
end)

RemoteEvents.ChatEvent.OnClientEvent:Connect(function(data)
	if data and data.message and data.username then
		ChatUI:addMessage(data)
	end
end)

UserInputService.InputBegan:Connect(function(input)
	if input.KeyCode == Enum.KeyCode.T and not isOpen then
		isOpen = true
		gui.frame.Visible = true
		gui.textBox:CaptureFocus()
	end
end)

return ChatUI
