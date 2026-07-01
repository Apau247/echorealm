local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local RemoteEvents = ReplicatedStorage.RemoteEvents

local CodeInjector = {}
local spawnedObjects = {}

local function getCharacterPosition()
	local char = player.Character
	if not char then return Vector3.new(0, 5, 0) end
	local root = char:FindFirstChild("HumanoidRootPart")
	if root then return root.Position end
	return Vector3.new(0, 5, 0)
end

function CodeInjector:inject(code)
	if type(code) ~= "string" or #code < 1 then
		return false, "No code provided"
	end

	local env = {
		print = function(...)
			local args = {...}
			local str = ""
			for _, v in ipairs(args) do
				str = str .. tostring(v) .. " "
			end
			warn("[EchoRealm] " .. str)
		end,
		warn = warn,
		Vector3 = Vector3,
		CFrame = CFrame,
		Color3 = Color3,
		UDim2 = UDim2,
		Instance = Instance,
		Enum = Enum,
		math = math,
		string = string,
		table = table,
		task = task,
		spawn = task.spawn,
		delay = task.delay,
		Player = player,
		Character = player.Character,
		Position = getCharacterPosition(),
		Workspace = workspace,
		Part = function(props)
			local p = Instance.new("Part")
			for k, v in pairs(props or {}) do
				pcall(function() p[k] = v end)
			end
			p.Anchored = true
			p.Parent = workspace
			table.insert(spawnedObjects, p)
			return p
		end,
		Sphere = function(props)
			local p = Instance.new("Part")
			p.Shape = Enum.PartType.Ball
			for k, v in pairs(props or {}) do
				pcall(function() p[k] = v end)
			end
			p.Anchored = true
			p.Parent = workspace
			table.insert(spawnedObjects, p)
			return p
		end,
		delete = function(obj)
			if obj then
				obj:Destroy()
				for i, v in ipairs(spawnedObjects) do
					if v == obj then
						table.remove(spawnedObjects, i)
						break
					end
				end
			end
		end,
		clear = function()
			for _, obj in ipairs(spawnedObjects) do
				obj:Destroy()
			end
			spawnedObjects = {}
		end,
	}

	local fn, err = loadstring("local player,char,pos = Player,Character,Position;\n" .. code)
	if not fn then
		return false, err
	end

	setfenv(fn, env)

	local success, result = pcall(fn)
	if success then
		return true, result
	else
		return false, tostring(result)
	end
end

function CodeInjector:clearObjects()
	for _, obj in ipairs(spawnedObjects) do
		obj:Destroy()
	end
	spawnedObjects = {}
end

function CodeInjector:getObjectCount()
	return #spawnedObjects
end

return CodeInjector
