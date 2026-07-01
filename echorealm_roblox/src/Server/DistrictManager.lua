local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Config = require(ReplicatedStorage.Config)
local DistrictData = require(ReplicatedStorage.DistrictData)

local DistrictManager = {}

function DistrictManager:init()
	local events = ReplicatedStorage.RemoteEvents
	local teleportEvent = events.TeleportEvent
	local districtChange = events.DistrictChange

	teleportEvent.OnServerEvent:Connect(function(player, targetUserId)
		local targetPlayer = Players:GetPlayerByUserId(targetUserId)
		if not targetPlayer or not targetPlayer.Character then
			return
		end

		local char = player.Character
		if not char then return end

		local targetChar = targetPlayer.Character
		local rootPart = targetChar:FindFirstChild("HumanoidRootPart")
		if rootPart then
			local hrp = char:FindFirstChild("HumanoidRootPart")
			if hrp then
				hrp.CFrame = rootPart.CFrame + Vector3.new(0, 5, 0)
			end
		end
	end)

	RunService.Heartbeat:Connect(function(dt)
		for _, player in ipairs(Players:GetPlayers()) do
			local char = player.Character
			if not char then continue end

			local rootPart = char:FindFirstChild("HumanoidRootPart")
			if not rootPart then continue end

			local pos = rootPart.Position
			local newDistrict = DistrictData.getDistrictAtPosition(pos)

			local handler = require(script.Parent.PlayerHandler)
			local data = handler.getPlayerData(player.UserId)
			if data and data.district ~= newDistrict then
				data.district = newDistrict

				if not data.visitedDistricts then
					data.visitedDistricts = {}
				end
				data.visitedDistricts[newDistrict] = true

				local districtInfo = DistrictData.getDistrictById(newDistrict)
				districtChange:FireClient(player, {
					district = newDistrict,
					label = districtInfo.label,
					color = districtInfo.Color or districtInfo.color,
				})
			end
		end
	end)
end

return DistrictManager
