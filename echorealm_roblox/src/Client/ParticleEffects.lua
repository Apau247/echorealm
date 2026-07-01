local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Debris = game:GetService("Debris")

local player = Players.LocalPlayer
local RemoteEvents = ReplicatedStorage.RemoteEvents

local ParticleEffects = {}

local function createParticle(part, color, lifetime)
	local emitter = Instance.new("ParticleEmitter")
	emitter.Rate = 50
	emitter.Lifetime = NumberRange.new(lifetime or 1.5)
	emitter.SpreadAngle = NumberRange.new(0, 360)
	emitter.Acceleration = Vector3.new(0, -5, 0)
	emitter.Drag = 5
	emitter.VelocityInheritance = 0
	emitter.Speed = NumberRange.new(5, 15)
	emitter.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	emitter.Transparency = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 0),
		NumberSequenceKeypoint.new(0.5, 0.5),
		NumberSequenceKeypoint.new(1, 1),
	})
	emitter.Size = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 0.5),
		NumberSequenceKeypoint.new(0.5, 0.3),
		NumberSequenceKeypoint.new(1, 0.1),
	})
	emitter.Color = ColorSequence.new(color)
	emitter.LightEmission = 0.5
	emitter.Parent = part

	Debris:AddItem(emitter, (lifetime or 1.5) + 1)

	return emitter
end

function ParticleEffects:burstAtPosition(position, color, count)
	local part = Instance.new("Part")
	part.Size = Vector3.new(0.1, 0.1, 0.1)
	part.Position = position
	part.Anchored = true
	part.CanCollide = false
	part.Transparency = 1
	part.Parent = workspace

	local emitter = createParticle(part, color or Color3.fromRGB(255, 107, 157), 1.5)
	emitter.Rate = count or 30
	emitter.SpreadAngle = NumberRange.new(0, 360)
	emitter.Speed = NumberRange.new(8, 20)

	task.delay(0.2, function()
		emitter.Enabled = false
		Debris:AddItem(part, 3)
	end)
end

function ParticleEffects:burstAtPlayer(color)
	local char = player.Character
	if not char then return end
	local root = char:FindFirstChild("HumanoidRootPart")
	if not root then return end

	self:burstAtPosition(root.Position + Vector3.new(0, 2, 0), color)
end

function ParticleEffects:trail(part, color)
	local attachment = Instance.new("Attachment")
	attachment.Parent = part

	local trail = Instance.new("Trail")
	trail.Attachment0 = attachment
	trail.Attachment1 = attachment
	trail.Color = ColorSequence.new(color or Color3.fromRGB(107, 203, 255))
	trail.Transparency = NumberSequence.new(0.5)
	trail.Lifetime = 1
	trail.Parent = part

	Debris:AddItem(trail, 3)
	return trail
end

function ParticleEffects:confetti(position)
	local part = Instance.new("Part")
	part.Size = Vector3.new(0.1, 0.1, 0.1)
	part.Position = position or Vector3.new(0, 10, 0)
	part.Anchored = true
	part.CanCollide = false
	part.Transparency = 1
	part.Parent = workspace

	local colors = {
		Color3.fromRGB(255, 107, 157),
		Color3.fromRGB(107, 203, 255),
		Color3.fromRGB(255, 215, 0),
		Color3.fromRGB(167, 139, 250),
		Color3.fromRGB(52, 211, 153),
	}

	for i = 1, 5 do
		local emitter = Instance.new("ParticleEmitter")
		emitter.Rate = 10
		emitter.Lifetime = NumberRange.new(2, 4)
		emitter.SpreadAngle = NumberRange.new(0, 360)
		emitter.Acceleration = Vector3.new(0, -3, 0)
		emitter.Drag = 3
		emitter.VelocityInheritance = 0
		emitter.Speed = NumberRange.new(3, 10)
		emitter.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		emitter.Color = ColorSequence.new(colors[i])
		emitter.Rotation = NumberRange.new(0, 360)
		emitter.Size = NumberSequence.new(0.3)
		emitter.Parent = part

		Debris:AddItem(emitter, 4)
	end

	task.delay(0.5, function()
		for _, child in ipairs(part:GetChildren()) do
			if child:IsA("ParticleEmitter") then
				child.Enabled = false
			end
		end
		Debris:AddItem(part, 3)
	end)
end

RemoteEvents.ParticleBurst.OnClientEvent:Connect(function(data)
	if data and data.position then
		ParticleEffects:burstAtPosition(
			data.position,
			data.color or Color3.fromRGB(107, 203, 255)
		)
	end
end)

return ParticleEffects
