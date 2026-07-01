local Workspace = game:GetService("Workspace")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Debris = game:GetService("Debris")

local Config = require(ReplicatedStorage.Config)

local CentralHub = {}

function CentralHub:build()
	local ground = Instance.new("Part")
	ground.Name = "Ground"
	ground.Size = Vector3.new(Config.World.GroundSize, 1, Config.World.GroundSize)
	ground.Position = Vector3.new(0, -0.5, 0)
	ground.Anchored = true
	ground.Material = Enum.Material.Grass
	ground.Color = Color3.fromRGB(26, 26, 58)
	ground.Parent = Workspace

	local centerGlow = Instance.new("Part")
	centerGlow.Name = "CenterGlow"
	centerGlow.Size = Vector3.new(60, 0.2, 60)
	centerGlow.Position = Vector3.new(0, 0.1, 0)
	centerGlow.Anchored = true
	centerGlow.Transparency = 0.8
	centerGlow.Material = Enum.Material.Neon
	centerGlow.Color = Color3.fromRGB(68, 136, 255)
	centerGlow.Parent = Workspace

	self:buildFountain()
	self:buildBuildings()
	self:buildTrees()
	self:buildPortals()
	self:buildSpawnPad()
end

function CentralHub:buildFountain()
	local group = Instance.new("Model")
	group.Name = "Fountain"
	group.Parent = Workspace

	local base = Instance.new("Part")
	base.Name = "Base"
	base.Size = Vector3.new(6, 0.5, 6)
	base.Position = Vector3.new(0, 0.25, 0)
	base.Anchored = true
	base.Color = Color3.fromRGB(102, 119, 153)
	base.Material = Enum.Material.Slate
	base.Parent = group

	local pillar = Instance.new("Part")
	pillar.Name = "Pillar"
	pillar.Size = Vector3.new(0.8, 2, 0.8)
	pillar.Position = Vector3.new(0, 1.25, 0)
	pillar.Anchored = true
	pillar.Color = Color3.fromRGB(136, 170, 204)
	pillar.Material = Enum.Material.Marble
	pillar.Parent = group

	local bowl = Instance.new("Part")
	bowl.Name = "Bowl"
	bowl.Size = Vector3.new(1.6, 0.4, 1.6)
	bowl.Position = Vector3.new(0, 2.3, 0)
	bowl.Anchored = true
	bowl.Color = Color3.fromRGB(136, 170, 204)
	bowl.Material = Enum.Material.Glass
	bowl.Transparency = 0.3
	bowl.Parent = group

	local glowBall = Instance.new("Part")
	glowBall.Name = "GlowBall"
	glowBall.Size = Vector3.new(0.8, 0.8, 0.8)
	glowBall.Shape = Enum.PartType.Ball
	glowBall.Position = Vector3.new(0, 2.6, 0)
	glowBall.Anchored = true
	glowBall.Color = Color3.fromRGB(68, 136, 255)
	glowBall.Material = Enum.Material.Neon
	glowBall.Transparency = 0.3
	glowBall.Parent = group

	local pointLight = Instance.new("PointLight")
	pointLight.Color = Color3.fromRGB(68, 136, 255)
	pointLight.Brightness = 3
	pointLight.Range = 12
	pointLight.Parent = glowBall

	local emitter = Instance.new("ParticleEmitter")
	emitter.Rate = 20
	emitter.Lifetime = NumberRange.new(1, 2)
	emitter.SpreadAngle = NumberRange.new(0, 360)
	emitter.Acceleration = Vector3.new(0, 2, 0)
	emitter.Speed = NumberRange.new(1, 3)
	emitter.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	emitter.Color = ColorSequence.new(Color3.fromRGB(68, 136, 255))
	emitter.Size = NumberSequence.new(0.2)
	emitter.Transparency = NumberSequence.new(0.5)
	emitter.Parent = glowBall
end

function CentralHub:buildBuildings()
	local buildingData = {
		{ pos = Vector3.new(-18, 0, -18), size = Vector3.new(6, 6, 6), color = Color3.fromRGB(102, 68, 170) },
		{ pos = Vector3.new(18, 0, -18), size = Vector3.new(6, 8, 6), color = Color3.fromRGB(170, 68, 102) },
		{ pos = Vector3.new(-18, 0, 18), size = Vector3.new(6, 5, 6), color = Color3.fromRGB(68, 170, 102) },
		{ pos = Vector3.new(18, 0, 18), size = Vector3.new(6, 7, 6), color = Color3.fromRGB(170, 136, 68) },
	}

	for _, b in ipairs(buildingData) do
		local part = Instance.new("Part")
		part.Size = b.size
		part.Position = b.pos + Vector3.new(0, b.size.Y / 2, 0)
		part.Anchored = true
		part.Color = b.color
		part.Material = Enum.Material.Glass
		part.Transparency = 0.2
		part.Parent = Workspace

		local glow = Instance.new("Part")
		glow.Size = b.size * 1.1
		glow.Position = part.Position
		glow.Anchored = true
		glow.Color = b.color
		glow.Transparency = 0.9
		glow.Material = Enum.Material.Neon
		glow.Parent = Workspace

		local pointLight = Instance.new("PointLight")
		pointLight.Color = b.color
		pointLight.Brightness = 1
		pointLight.Range = 8
		pointLight.Parent = part
	end
end

function CentralHub:buildTrees()
	local positions = {
		Vector3.new(-10, 0, -10), Vector3.new(10, 0, -10),
		Vector3.new(-10, 0, 10), Vector3.new(10, 0, 10),
		Vector3.new(-25, 0, 0), Vector3.new(25, 0, 0),
		Vector3.new(0, 0, -25), Vector3.new(0, 0, 25),
	}

	for _, pos in ipairs(positions) do
		local hue = 0.3 + math.random() * 0.1
		local sat = 0.6
		local val = 0.5 + math.random() * 0.3

		local trunk = Instance.new("Part")
		trunk.Size = Vector3.new(0.3, 1.5, 0.3)
		trunk.Position = pos + Vector3.new(0, 0.75, 0)
		trunk.Anchored = true
		trunk.Color = Color3.fromRGB(136, 102, 68)
		trunk.Material = Enum.Material.Wood
		trunk.Parent = Workspace

		local foliage = Instance.new("Part")
		foliage.Size = Vector3.new(2, 2, 2)
		foliage.Shape = Enum.PartType.Ball
		foliage.Position = pos + Vector3.new(0, 2.5 + math.random(), 0)
		foliage.Anchored = true
		foliage.Color = Color3.fromHSV(hue, sat, val)
		foliage.Material = Enum.Material.Leaves
		foliage.Parent = Workspace

		local glow = Instance.new("Part")
		glow.Size = Vector3.new(2.4, 2.4, 2.4)
		glow.Shape = Enum.PartType.Ball
		glow.Position = foliage.Position
		glow.Anchored = true
		glow.Color = foliage.Color
		glow.Transparency = 0.85
		glow.Material = Enum.Material.Neon
		glow.Parent = Workspace
	end
end

function CentralHub:buildPortals()
	local portalData = {
		{ id = "kid_safe", pos = Vector3.new(60, 0, 0), label = "KidSafe Zone", color = Color3.fromRGB(255, 136, 170) },
		{ id = "career_hub", pos = Vector3.new(-60, 0, 0), label = "Career Hub", color = Color3.fromRGB(136, 255, 170) },
		{ id = "faith_district", pos = Vector3.new(0, 0, 60), label = "Faith District", color = Color3.fromRGB(255, 204, 68) },
		{ id = "virtual_academy", pos = Vector3.new(0, 0, -60), label = "Virtual Academy", color = Color3.fromRGB(170, 136, 255) },
	}

	for _, p in ipairs(portalData) do
		local group = Instance.new("Model")
		group.Name = p.id .. "_Portal"
		group.Parent = Workspace

		local arch1 = Instance.new("Part")
		arch1.Size = Vector3.new(3, 0.3, 0.3)
		arch1.CFrame = CFrame.new(p.pos + Vector3.new(0, 2.5, 0)) * CFrame.Angles(0, math.pi/2, 0)
		arch1.Anchored = true
		arch1.Color = p.color
		arch1.Material = Enum.Material.Neon
		arch1.Parent = group

		local arch2 = arch1:Clone()
		arch2.CFrame = CFrame.new(p.pos + Vector3.new(0, 1.5, 0)) * CFrame.Angles(0, math.pi/2, 0)
		arch2.Parent = group

		local pillarPositions = { Vector3.new(-1.8, 2, 0), Vector3.new(1.8, 2, 0) }
		for _, offset in ipairs(pillarPositions) do
			local pillar = Instance.new("Part")
			pillar.Size = Vector3.new(0.3, 4, 0.3)
			pillar.Position = p.pos + offset
			pillar.Anchored = true
			pillar.Color = p.color
			pillar.Material = Enum.Material.Metal
			pillar.Parent = group
		end

		local glow = Instance.new("Part")
		glow.Size = Vector3.new(2, 3, 0.2)
		glow.Position = p.pos + Vector3.new(0, 2, 0)
		glow.Anchored = true
		glow.Color = p.color
		glow.Transparency = 0.5
		glow.Material = Enum.Material.Neon
		glow.Parent = group

		local pointLight = Instance.new("PointLight")
		pointLight.Color = p.color
		pointLight.Brightness = 2
		pointLight.Range = 6
		pointLight.Parent = glow
	end
end

function CentralHub:buildSpawnPad()
	local pad = Instance.new("Part")
	pad.Name = "SpawnPad"
	pad.Size = Vector3.new(6, 0.2, 6)
	pad.Position = Config.World.SpawnPosition - Vector3.new(0, 0.1, 0)
	pad.Anchored = true
	pad.Color = Color3.fromRGB(255, 107, 157)
	pad.Material = Enum.Material.Neon
	pad.Transparency = 0.4
	pad.Parent = Workspace

	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(255, 107, 157)
	light.Brightness = 2
	light.Range = 8
	light.Parent = pad
end

return CentralHub
