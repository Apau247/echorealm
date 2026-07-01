local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Config)
local DistrictData = require(ReplicatedStorage.DistrictData)

local PlayerHandler = {}

local playerData = {}

function PlayerHandler.init()
	Players.PlayerAdded:Connect(function(player)
		playerData[player.UserId] = {
			userId = player.UserId,
			username = player.Name,
			district = "central_hub",
			messages = 0,
			missions = {},
			objectsSpawned = 0,
			distanceTraveled = 0,
			visitedDistricts = {},
			joinedAt = os.time(),
		}

		player:LoadCharacter()
		local char = player.Character or player.CharacterAdded:Wait()
		if char then
			char:SetPrimaryPartCFrame(
				CFrame.new(Config.World.SpawnPosition)
			)
		end

		if player:IsDescendantOf(Players) then
			local event = ReplicatedStorage.RemoteEvents.PlayerDataEvent
			event:FireClient(player, "welcome", {
				message = "✦ Welcome to EchoRealm, " .. player.Name .. "!",
				districts = DistrictData.getAllDistricts(),
				playerData = playerData[player.UserId],
			})
		end

		player.CharacterAdded:Connect(function(char)
			task.wait(0.5)
			char:SetPrimaryPartCFrame(
				CFrame.new(Config.World.SpawnPosition)
			)
		end)
	end)

	Players.PlayerRemoving:Connect(function(player)
		playerData[player.UserId] = nil
	end)
end

function PlayerHandler.getPlayerData(userId)
	return playerData[userId]
end

function PlayerHandler.updatePlayerData(userId, key, value)
	if playerData[userId] then
		playerData[userId][key] = value
	end
end

return PlayerHandler
