local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local ServerScriptService = game:GetService("ServerScriptService")
local RunService = game:GetService("RunService")

local Config = require(ReplicatedStorage.Config)
local DistrictData = require(ReplicatedStorage.DistrictData)

local PlayerHandler = require(ServerScriptService.PlayerHandler)
local ChatService = require(ServerScriptService.ChatService)
local CodeExecutor = require(ServerScriptService.CodeExecutor)
local DistrictManager = require(ServerScriptService.DistrictManager)

local RemoteEvents = ReplicatedStorage:FindFirstChild("RemoteEvents")
if not RemoteEvents then
	RemoteEvents = Instance.new("Folder")
	RemoteEvents.Name = "RemoteEvents"
	RemoteEvents.Parent = ReplicatedStorage
end

local function ensureRemoteEvent(name)
	local existing = RemoteEvents:FindFirstChild(name)
	if existing then return existing end
	local event = Instance.new("RemoteEvent")
	event.Name = name
	event.Parent = RemoteEvents
	return event
end

ensureRemoteEvent("ChatEvent")
ensureRemoteEvent("ExecuteCode")
ensureRemoteEvent("CodeResult")
ensureRemoteEvent("TeleportEvent")
ensureRemoteEvent("MissionComplete")
ensureRemoteEvent("PlayerDataEvent")
ensureRemoteEvent("DistrictChange")
ensureRemoteEvent("ParticleBurst")

ChatService:init()
CodeExecutor:init()
DistrictManager:init()

PlayerHandler:init()

print("✦ EchoRealm Server initialized")
