local Config = require(script.Parent.Config)

local DistrictData = {}

function DistrictData.getDistrictAtPosition(position)
	local closestDistrict = "central_hub"
	local closestDistance = 20

	for _, district in pairs(Config.Districts) do
		if district.id == "central_hub" then
			continue
		end
		local distance = (position - district.spawn).Magnitude
		if distance < closestDistance then
			closestDistance = distance
			closestDistrict = district.id
		end
	end

	return closestDistrict
end

function DistrictData.getDistrictById(id)
	for _, district in pairs(Config.Districts) do
		if district.id == id then
			return district
		end
	end
	return Config.Districts.CentralHub
end

function DistrictData.getAllDistricts()
	local list = {}
	for _, district in pairs(Config.Districts) do
		table.insert(list, district)
	end
	return list
end

function DistrictData.getPortalPosition(districtId)
	local district = DistrictData.getDistrictById(districtId)
	if district then
		return district.spawn + Vector3.new(0, 0, 0)
	end
	return Vector3.new(0, 5, 0)
end

return DistrictData
