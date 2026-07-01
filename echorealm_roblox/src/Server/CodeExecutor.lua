local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local RunService = game:GetService("RunService")

local Config = require(ReplicatedStorage.Config)

local CodeExecutor = {}

local sandboxEnv = {
	print = print,
	warn = warn,
	error = error,
	task = task,
	Vector3 = Vector3,
	CFrame = CFrame,
	Color3 = Color3,
	UDim2 = UDim2,
	NumberSequence = NumberSequence,
	NumberRange = NumberRange,
	BrickColor = BrickColor,
	Region3 = Region3,
	Ray = Ray,
	Random = Random,
	math = math,
	string = string,
	table = table,
	os = os,
	Instance = Instance,
	Enum = Enum,
	Workspace = workspace,
	game = game,
	Player = nil,
	Part = function(props)
		local part = Instance.new("Part")
		for k, v in pairs(props or {}) do
			pcall(function() part[k] = v end)
		end
		part.Anchored = true
		part.Parent = workspace
		return part
	end,
	Sphere = function(props)
		local part = Instance.new("Part")
		part.Shape = Enum.PartType.Ball
		for k, v in pairs(props or {}) do
			pcall(function() part[k] = v end)
		end
		part.Anchored = true
		part.Parent = workspace
		return part
	end,
	Wedge = function(props)
		local part = Instance.new("WedgePart")
		for k, v in pairs(props or {}) do
			pcall(function() part[k] = v end)
		end
		part.Anchored = true
		part.Parent = workspace
		return part
	end,
	Cylinder = function(props)
		local part = Instance.new("Part")
		part.Shape = Enum.PartType.Cylinder
		for k, v in pairs(props or {}) do
			pcall(function() part[k] = v end)
		end
		part.Anchored = true
		part.Parent = workspace
		return part
	end,
	Mesh = function(meshId, part)
		local mesh = Instance.new("SpecialMesh")
		mesh.MeshId = meshId or ""
		mesh.Parent = part or Instance.new("Part")
		return mesh
	end,
	Beam = function(part0, part1, props)
		local beam = Instance.new("Beam")
		beam.Attachment0 = part0 and part0:FindFirstChildOfClass("Attachment") or Instance.new("Attachment")
		beam.Attachment1 = part1 and part1:FindFirstChildOfClass("Attachment") or Instance.new("Attachment")
		for k, v in pairs(props or {}) do
			pcall(function() beam[k] = v end)
		end
		beam.Parent = workspace
		return beam
	end,
	Effect = function(effectType, props)
		local effect = Instance.new(effectType or "Explosion")
		for k, v in pairs(props or {}) do
			pcall(function() effect[k] = v end)
		end
		effect.Parent = workspace
		return effect
	end,
	createFire = function(parent, size, heat)
		local fire = Instance.new("Fire")
		fire.Parent = parent or workspace
		fire.Size = size or 5
		fire.Heat = heat or 10
		return fire
	end,
	createSparkles = function(parent)
		local s = Instance.new("Sparkles")
		s.Parent = parent or workspace
		return s
	end,
	tween = function(obj, tweenInfo, goalProps)
		local ts = game:GetService("TweenService")
		local info = TweenInfo.new(
			tweenInfo.Time or 1,
			Enum.EasingStyle[tweenInfo.Style or "Quad"],
			Enum.EasingDirection[tweenInfo.Direction or "Out"]
		)
		local tween = ts:Create(obj, info, goalProps)
		tween:Play()
		return tween
	end,
	sound = function(soundId, parent, volume)
		local s = Instance.new("Sound")
		s.SoundId = soundId or ""
		s.Parent = parent or workspace
		s.Volume = volume or 0.5
		s:Play()
		return s
	end,
}

function CodeExecutor:init()
	local events = ReplicatedStorage.RemoteEvents
	local executeCode = events.ExecuteCode
	local codeResult = events.CodeResult

	executeCode.OnServerEvent:Connect(function(player, code)
		if type(code) ~= "string" or #code > 5000 then
			codeResult:FireClient(player, {
				success = false,
				error = "Code too long (max 5000 chars)",
			})
			return
		end

		local env = {}
		for k, v in pairs(sandboxEnv) do
			env[k] = v
		end
		env.Player = player
		env.Character = player.Character

		local success, result = pcall(function()
			local fn, err = loadstring(code)
			if not fn then
				error(err, 0)
			end
			setfenv(fn, env)
			local results = table.pack(fn())
			return table.unpack(results, 1, results.n)
		end)

		if success then
			codeResult:FireClient(player, {
				success = true,
				result = tostring(result),
			})

			local handler = require(ServerScriptService.PlayerHandler)
			local data = handler.getPlayerData(player.UserId)
			if data then
				data.objectsSpawned = (data.objectsSpawned or 0) + 1
			end

			local particleEvent = events.ParticleBurst
			local char = player.Character
			if char and char:FindFirstChild("HumanoidRootPart") then
				particleEvent:FireAllClients({
					position = char.HumanoidRootPart.Position,
					color = Color3.fromRGB(107, 203, 255),
				})
			end
		else
			codeResult:FireClient(player, {
				success = false,
				error = tostring(result),
			})
		end
	end)
end

return CodeExecutor
