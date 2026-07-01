local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Config)

local DayNightCycle = {}
local time = 0
local cycleDuration = 180

function DayNightCycle:init()
	Lighting.ClockTime = 12
	Lighting.Brightness = 2
	Lighting.Ambient = Color3.fromRGB(68, 68, 119)
	Lighting.OutdoorAmbient = Color3.fromRGB(136, 204, 255)
	Lighting.FogEnd = 200
	Lighting.GlobalShadows = true

	local colorCorrection = Instance.new("ColorCorrectionEffect")
	colorCorrection.Contrast = 0.1
	colorCorrection.Saturation = 0.2
	colorCorrection.Parent = Lighting

	local bloom = Instance.new("BloomEffect")
	bloom.Threshold = 0.5
	bloom.Intensity = 0.3
	bloom.Size = 16
	bloom.Parent = Lighting

	local sunRays = Instance.new("SunRaysEffect")
	sunRays.Intensity = 0.1
	sunRays.Spread = 0.5
	sunRays.Parent = Lighting

	local sky = Instance.new("Sky")
	sky.SkyboxBk = "rbxasset://sky/cloudy/sky512_bk.tex"
	sky.SkyboxDn = "rbxasset://sky/cloudy/sky512_dn.tex"
	sky.SkyboxFt = "rbxasset://sky/cloudy/sky512_ft.tex"
	sky.SkyboxLf = "rbxasset://sky/cloudy/sky512_lf.tex"
	sky.SkyboxRt = "rbxasset://sky/cloudy/sky512_rt.tex"
	sky.SkyboxUp = "rbxasset://sky/cloudy/sky512_up.tex"
	sky.SunAngularSize = 8
	sky.MoonAngularSize = 6
	sky.Parent = Lighting

	RunService.Heartbeat:Connect(function(dt)
		time += dt / cycleDuration
		local cycle = time % 1
		Lighting.ClockTime = cycle * 24

		local dayFactor = (math.sin(cycle * math.pi * 2 - math.pi / 2) + 1) / 2
		Lighting.Brightness = 0.5 + dayFactor * 2
		Lighting.Ambient = Color3.new(
			0.15 + dayFactor * 0.25,
			0.15 + dayFactor * 0.3,
			0.3 + dayFactor * 0.4
		)
		Lighting.FogColor = Color3.new(
			0.05 + dayFactor * 0.1,
			0.05 + dayFactor * 0.1,
			0.15 + dayFactor * 0.2
		)
		Lighting.FogEnd = 80 + dayFactor * 120
	end)
end

return DayNightCycle
