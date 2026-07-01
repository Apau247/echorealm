local Workspace = game:GetService("Workspace")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Config)

local DistrictTemplates = {}

function DistrictTemplates:buildDistrict(districtId)
	local district = nil
	for _, d in pairs(Config.Districts) do
		if d.id == districtId then
			district = d
			break
		end
	end
	if not district or district.id == "central_hub" then return end

	local group = Instance.new("Model")
	group.Name = district.id .. "_Content"
	group.Parent = Workspace

	local ground = Instance.new("Part")
	ground.Size = Vector3.new(20, 0.5, 20)
	ground.Position = district.spawn - Vector3.new(0, 0.25, 0)
	ground.Anchored = true
	ground.Color = district.color
	ground.Transparency = 0.7
	ground.Material = Enum.Material.Glass
	ground.Parent = group

	local glow = Instance.new("Part")
	glow.Size = Vector3.new(18, 0.2, 18)
	glow.Position = district.spawn - Vector3.new(0, 0.1, 0)
	glow.Anchored = true
	glow.Color = district.color
	glow.Transparency = 0.5
	glow.Material = Enum.Material.Neon
	glow.Parent = group

	local light = Instance.new("PointLight")
	light.Color = district.color
	light.Brightness = 3
	light.Range = 15
	light.Parent = glow

	local welcome = Instance.new("Part")
	welcome.Name = "WelcomeSign"
	welcome.Size = Vector3.new(6, 1, 0.2)
	welcome.Position = district.spawn + Vector3.new(0, 3, -2)
	welcome.Anchored = true
	welcome.Color = district.color
	welcome.Material = Enum.Material.Neon
	welcome.Transparency = 0.2
	welcome.Parent = group

	local beacon = Instance.new("Part")
	beacon.Name = "Beacon"
	beacon.Size = Vector3.new(0.5, 0.5, 0.5)
	beacon.Shape = Enum.PartType.Ball
	beacon.Position = district.spawn + Vector3.new(0, 8, 0)
	beacon.Anchored = true
	beacon.Color = district.color
	beacon.Material = Enum.Material.Neon
	beacon.Parent = group

	local beam = Instance.new("CylinderHandleAdornment")
	beam.Height = 8
	beam.Radius = 0.3
	beam.Color3 = district.color
	beam.Transparency = 0.5
	beam.CFrame = CFrame.new(district.spawn + Vector3.new(0, 4, 0))
	beam.Adornee = beacon
	beam.AlwaysOnTop = true
	beam.ZIndex = 0
	beam.Parent = beacon

	return group
end

function DistrictTemplates:buildAll()
	for _, district in pairs(Config.Districts) do
		if district.id ~= "central_hub" then
			self:buildDistrict(district.id)
		end
	end
end

return DistrictTemplates
