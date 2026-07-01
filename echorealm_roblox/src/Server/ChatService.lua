local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TextChatService = game:GetService("TextChatService")

local ProfanityFilter = require(ReplicatedStorage.ProfanityFilter)

local ChatService = {}

function ChatService:init()
	local events = ReplicatedStorage.RemoteEvents
	local chatEvent = events.ChatEvent
	local playerDataEvent = events.PlayerDataEvent

	chatEvent.OnServerEvent:Connect(function(player, message)
		if type(message) ~= "string" or #message > 200 then
			return
		end

		local filtered = ProfanityFilter.filter(message)
		local timestamp = os.time()

		local data = {
			username = player.Name,
			userId = player.UserId,
			message = filtered,
			timestamp = timestamp,
			color = player:FindFirstChild("AvatarColor") and
				player.AvatarColor.Value or
				Color3.fromRGB(255, 107, 157),
		}

		for _, otherPlayer in ipairs(Players:GetPlayers()) do
			if otherPlayer ~= player then
				chatEvent:FireClient(otherPlayer, data)
			end
		end

		chatEvent:FireClient(player, data)
	end)

	TextChatService.ChatVersion = Enum.ChatVersion.TextChatService
	local textChannels = TextChatService:FindFirstChild("TextChannels")
	if textChannels then
		local rbxlGeneral = textChannels:FindFirstChild("RBXGeneral")
		if rbxlGeneral then
			rbxlGeneral.OnMessage:Connect(function(message)
				if message.Text then
					local filtered = ProfanityFilter.filter(message.Text)
					if filtered ~= message.Text then
						message:SetText(filtered)
					end
				end
			end)
		end
	end
end

return ChatService
