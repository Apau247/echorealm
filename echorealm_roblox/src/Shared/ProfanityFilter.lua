local Config = require(script.Parent.Config)

local ProfanityFilter = {}
local badWords = {}

for _, word in ipairs(Config.ProfanityList) do
	badWords[word:lower()] = true
end

function ProfanityFilter.filter(text)
	local lower = text:lower()
	local filtered = text
	for word in pairs(badWords) do
		local pattern = "%f[%a]" .. word .. "%f[%A]"
		local _, count = lower:gsub(pattern, function()
			filtered = filtered:gsub(
				pattern,
				string.rep("*", #word),
				1
			)
		end)
	end
	return filtered
end

function ProfanityFilter.isClean(text)
	return ProfanityFilter.filter(text) == text
end

function ProfanityFilter.addWord(word)
	badWords[word:lower()] = true
end

return ProfanityFilter
