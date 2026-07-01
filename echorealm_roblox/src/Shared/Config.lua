local Config = {}

Config.World = {
	GroundSize = 120,
	SpawnPosition = Vector3.new(0, 5, 0),
	Gravity = 196.2,
	WalkSpeed = 22,
	SprintSpeed = 40,
	JumpPower = 50,
}

Config.Districts = {
	CentralHub = {
		id = "central_hub",
		label = "Central Hub",
		color = Color3.fromRGB(136, 204, 255),
		spawn = Vector3.new(0, 5, 0),
	},
	KidSafe = {
		id = "kid_safe",
		label = "KidSafe Zone",
		color = Color3.fromRGB(255, 136, 170),
		spawn = Vector3.new(60, 5, 0),
	},
	CareerHub = {
		id = "career_hub",
		label = "Career Hub",
		color = Color3.fromRGB(136, 255, 170),
		spawn = Vector3.new(-60, 5, 0),
	},
	FaithDistrict = {
		id = "faith_district",
		label = "Faith District",
		color = Color3.fromRGB(255, 204, 68),
		spawn = Vector3.new(0, 5, 60),
	},
	VirtualAcademy = {
		id = "virtual_academy",
		label = "Virtual Academy",
		color = Color3.fromRGB(170, 136, 255),
		spawn = Vector3.new(0, 5, -60),
	},
}

Config.Missions = {
	{
		id = "first_steps",
		title = "👣 First Steps",
		description = "Move 100 studs from spawn.",
		reward = "Starter Badge",
		requiredDistance = 100,
	},
	{
		id = "code_master",
		title = "💻 Code Master",
		description = "Execute your first Lua script in the Studio.",
		reward = "Scripting Badge",
	},
	{
		id = "social_butterfly",
		title = "🦋 Social Butterfly",
		description = "Say hello in chat.",
		reward = "Chatter Badge",
	},
	{
		id = "architect",
		title = "🏗️ Architect",
		description = "Spawn 3 objects using code injection.",
		reward = "Builder Badge",
		requiredObjects = 3,
	},
	{
		id = "explorer",
		title = "🗺️ Explorer",
		description = "Visit all 5 districts.",
		reward = "Globe Badge",
		requiredDistricts = 5,
	},
	{
		id = "light_bringer",
		title = "✨ Light Bringer",
		description = "Change the fountain color using code.",
		reward = "Rainbow Badge",
	},
}

Config.ProfanityList = {
	"badword1", "badword2", "badword3",
}

Config.Colors = {
	Primary = Color3.fromRGB(255, 107, 157),
	Secondary = Color3.fromRGB(107, 203, 255),
	Accent = Color3.fromRGB(167, 139, 250),
	Success = Color3.fromRGB(52, 211, 153),
	Warning = Color3.fromRGB(251, 191, 36),
	Background = Color3.fromRGB(10, 10, 26),
	Surface = Color3.fromRGB(22, 22, 42),
	Text = Color3.fromRGB(232, 232, 255),
	TextDim = Color3.fromRGB(136, 136, 170),
}

return Config
